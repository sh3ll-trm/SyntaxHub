const express = require('express');
const { openDb } = require('../database');
const { marked } = require('marked');
const createDomPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const window = new JSDOM('').window;
const DOMPurify = createDomPurify(window);
const router = express.Router();

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
};

// Middleware to update last activity
const updateActivity = async (req, res, next) => {
    if (req.session.user) {
        const db = await openDb();
        await db.run('UPDATE users SET last_activity = CURRENT_TIMESTAMP WHERE id = ?', [req.session.user.id]);
    }
    next();
};

// Middleware to check if user is admin or moderator
const isModerator = (req, res, next) => {
    if (req.session.user && (req.session.user.role === 'admin' || req.session.user.role === 'moderator')) {
        next();
    } else {
        res.status(403).send('Access denied');
    }
};

router.use(updateActivity);

// Home Page (Feed)
router.get('/', async (req, res) => {
    const db = await openDb();
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const sort = req.query.sort || 'newest';
    const category = req.query.category;
    const search = req.query.search;

    let orderBy = 'posts.is_pinned DESC, posts.created_at DESC';
    if (sort === 'popular') {
        orderBy = 'posts.is_pinned DESC, vote_count DESC, posts.created_at DESC';
    } else if (sort === 'discussed') {
        orderBy = 'posts.is_pinned DESC, comment_count DESC, posts.created_at DESC';
    } else if (sort === 'views') {
        orderBy = 'posts.is_pinned DESC, posts.views DESC, posts.created_at DESC';
    }

    let whereClause = 'posts.is_deleted = 0';
    let params = [];
    
    if (category) {
        whereClause += ' AND EXISTS (SELECT 1 FROM post_categories pc JOIN categories c ON pc.category_id = c.id WHERE pc.post_id = posts.id AND c.slug = ?)';
        params.push(category);
    }

    if (search) {
        whereClause += ' AND (posts.title LIKE ? OR posts.content LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    const posts = await db.all(`
        SELECT posts.*, 
               users.username, 
               users.avatar_url,
               users.reputation,
               COALESCE(SUM(votes.vote_type), 0) as vote_count,
               COUNT(DISTINCT comments.id) as comment_count,
               (SELECT GROUP_CONCAT(c.name) FROM post_categories pc 
                JOIN categories c ON pc.category_id = c.id 
                WHERE pc.post_id = posts.id) as categories
        FROM posts 
        JOIN users ON posts.user_id = users.id 
        LEFT JOIN votes ON posts.id = votes.post_id
        LEFT JOIN comments ON posts.id = comments.post_id AND comments.is_deleted = 0
        WHERE ${whereClause}
        GROUP BY posts.id
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
    `, [...params, limit, offset]);

    const totalPosts = await db.get(`
        SELECT COUNT(DISTINCT posts.id) as count 
        FROM posts 
        LEFT JOIN post_categories pc ON posts.id = pc.post_id
        LEFT JOIN categories c ON pc.category_id = c.id
        WHERE ${whereClause}
    `, params);

    const categories = await db.all('SELECT * FROM categories ORDER BY name');

    // Get user votes if logged in
    let userVotes = {};
    let userBookmarks = {};
    if (req.session.user) {
        const votes = await db.all('SELECT post_id, vote_type FROM votes WHERE user_id = ?', [req.session.user.id]);
        votes.forEach(v => userVotes[v.post_id] = v.vote_type);
        
        const bookmarks = await db.all('SELECT post_id FROM bookmarks WHERE user_id = ?', [req.session.user.id]);
        bookmarks.forEach(b => userBookmarks[b.post_id] = true);
    }

    // Format dates and truncate content for preview
    posts.forEach(post => {
        post.formattedDate = new Date(post.created_at).toLocaleDateString();
        post.preview = post.content.length > 200 ? post.content.substring(0, 200) + '...' : post.content;
        post.userVote = userVotes[post.id] || 0;
        post.isBookmarked = userBookmarks[post.id] || false;
        post.categoryList = post.categories ? post.categories.split(',') : [];
    });

    const totalPages = Math.ceil(totalPosts.count / limit);

    res.render('index', { 
        posts, 
        categories, 
        currentPage: page, 
        totalPages,
        sort,
        category,
        search: search || ''
    });
});

// Create Post Page
router.get('/create-post', isAuthenticated, async (req, res) => {
    const db = await openDb();
    const categories = await db.all('SELECT * FROM categories ORDER BY name');
    res.render('create-post', { categories });
});

// Create Post Logic
router.post('/post', isAuthenticated, async (req, res) => {
    const { title, content, categories } = req.body;
    const db = await openDb();

    const result = await db.run(
        'INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)',
        [req.session.user.id, title, content]
    );

    const postId = result.lastID;

    // Add categories
    if (categories) {
        const categoryIds = Array.isArray(categories) ? categories : [categories];
        for (const categoryId of categoryIds) {
            await db.run('INSERT INTO post_categories (post_id, category_id) VALUES (?, ?)', [postId, categoryId]);
        }
    }

    res.redirect(`/post/${postId}`);
});

// View Single Post
router.get('/post/:id', async (req, res) => {
    const db = await openDb();
    
    // Increment view count
    await db.run('UPDATE posts SET views = views + 1 WHERE id = ?', [req.params.id]);

    const post = await db.get(`
        SELECT posts.*, 
               users.username, 
               users.avatar_url,
               users.reputation,
               users.role,
               COALESCE(SUM(votes.vote_type), 0) as vote_count
        FROM posts 
        JOIN users ON posts.user_id = users.id 
        LEFT JOIN votes ON posts.id = votes.post_id
        WHERE posts.id = ?
        GROUP BY posts.id
    `, [req.params.id]);

    if (!post || post.is_deleted) {
        return res.status(404).send('Post not found');
    }

    // Get categories for this post
    const postCategories = await db.all(`
        SELECT c.* FROM categories c
        JOIN post_categories pc ON c.id = pc.category_id
        WHERE pc.post_id = ?
    `, [req.params.id]);

    // Render markdown
    post.contentHtml = DOMPurify.sanitize(marked.parse(post.content));
    post.formattedDate = new Date(post.created_at).toLocaleString();
    if (post.edited_at) {
        post.editedDate = new Date(post.edited_at).toLocaleString();
    }

    // Get user vote and bookmark status
    let userVote = 0;
    let isBookmarked = false;
    if (req.session.user) {
        const vote = await db.get('SELECT vote_type FROM votes WHERE user_id = ? AND post_id = ?', 
            [req.session.user.id, req.params.id]);
        if (vote) userVote = vote.vote_type;

        const bookmark = await db.get('SELECT id FROM bookmarks WHERE user_id = ? AND post_id = ?',
            [req.session.user.id, req.params.id]);
        isBookmarked = !!bookmark;
    }

    const comments = await db.all(`
        SELECT comments.*, 
               users.username, 
               users.avatar_url,
               users.reputation,
               users.role
        FROM comments 
        JOIN users ON comments.user_id = users.id 
        WHERE post_id = ? AND comments.is_deleted = 0
        ORDER BY created_at ASC
    `, [req.params.id]);

    // Format comment dates
    comments.forEach(comment => {
        comment.formattedDate = new Date(comment.created_at).toLocaleString();
        if (comment.edited_at) {
            comment.editedDate = new Date(comment.edited_at).toLocaleString();
        }
    });

    // Build threaded comments structure
    const commentMap = {};
    const rootComments = [];
    
    comments.forEach(comment => {
        comment.replies = [];
        commentMap[comment.id] = comment;
    });
    
    comments.forEach(comment => {
        if (comment.parent_comment_id) {
            if (commentMap[comment.parent_comment_id]) {
                commentMap[comment.parent_comment_id].replies.push(comment);
            }
        } else {
            rootComments.push(comment);
        }
    });

    res.render('post', { 
        post, 
        comments: rootComments, 
        categories: postCategories,
        userVote,
        isBookmarked
    });
});

// Add Comment
router.post('/post/:id/comment', isAuthenticated, async (req, res) => {
    const { content, parent_comment_id } = req.body;
    const db = await openDb();

    await db.run(
        'INSERT INTO comments (post_id, user_id, content, parent_comment_id) VALUES (?, ?, ?, ?)',
        [req.params.id, req.session.user.id, content, parent_comment_id || null]
    );

    // Create notification for post author
    const post = await db.get('SELECT user_id FROM posts WHERE id = ?', [req.params.id]);
    if (post.user_id !== req.session.user.id) {
        await db.run(
            'INSERT INTO notifications (user_id, actor_id, type, post_id) VALUES (?, ?, ?, ?)',
            [post.user_id, req.session.user.id, 'comment', req.params.id]
        );
    }

    // If it's a reply, notify the parent comment author
    if (parent_comment_id) {
        const parentComment = await db.get('SELECT user_id FROM comments WHERE id = ?', [parent_comment_id]);
        if (parentComment.user_id !== req.session.user.id) {
            await db.run(
                'INSERT INTO notifications (user_id, actor_id, type, post_id, comment_id) VALUES (?, ?, ?, ?, ?)',
                [parentComment.user_id, req.session.user.id, 'reply', req.params.id, parent_comment_id]
            );
        }
    }

    res.redirect(`/post/${req.params.id}`);
});

// Edit Post Page
router.get('/post/:id/edit', isAuthenticated, async (req, res) => {
    const db = await openDb();
    const post = await db.get('SELECT * FROM posts WHERE id = ? AND user_id = ?', [req.params.id, req.session.user.id]);
    
    if (!post) {
        return res.status(403).send('You can only edit your own posts');
    }

    const categories = await db.all('SELECT * FROM categories ORDER BY name');
    const postCategories = await db.all('SELECT category_id FROM post_categories WHERE post_id = ?', [req.params.id]);
    const selectedCategories = postCategories.map(pc => pc.category_id);

    res.render('edit-post', { post, categories, selectedCategories });
});

// Update Post
router.post('/post/:id/edit', isAuthenticated, async (req, res) => {
    const { title, content, categories } = req.body;
    const db = await openDb();

    const post = await db.get('SELECT * FROM posts WHERE id = ? AND user_id = ?', [req.params.id, req.session.user.id]);
    if (!post) {
        return res.status(403).send('You can only edit your own posts');
    }

    await db.run(
        'UPDATE posts SET title = ?, content = ?, edited_at = CURRENT_TIMESTAMP WHERE id = ?',
        [title, content, req.params.id]
    );

    // Update categories
    await db.run('DELETE FROM post_categories WHERE post_id = ?', [req.params.id]);
    if (categories) {
        const categoryIds = Array.isArray(categories) ? categories : [categories];
        for (const categoryId of categoryIds) {
            await db.run('INSERT INTO post_categories (post_id, category_id) VALUES (?, ?)', [req.params.id, categoryId]);
        }
    }

    res.redirect(`/post/${req.params.id}`);
});

// Delete Post
router.post('/post/:id/delete', isAuthenticated, async (req, res) => {
    const db = await openDb();
    const post = await db.get('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    
    if (!post) {
        return res.status(404).send('Post not found');
    }

    // Check if user owns the post or is a moderator
    if (post.user_id !== req.session.user.id && req.session.user.role !== 'admin' && req.session.user.role !== 'moderator') {
        return res.status(403).send('Access denied');
    }

    await db.run('UPDATE posts SET is_deleted = 1 WHERE id = ?', [req.params.id]);
    res.redirect('/');
});

// Edit Comment
router.post('/comment/:id/edit', isAuthenticated, async (req, res) => {
    const { content, post_id } = req.body;
    const db = await openDb();

    const comment = await db.get('SELECT * FROM comments WHERE id = ? AND user_id = ?', [req.params.id, req.session.user.id]);
    if (!comment) {
        return res.status(403).send('You can only edit your own comments');
    }

    await db.run(
        'UPDATE comments SET content = ?, edited_at = CURRENT_TIMESTAMP WHERE id = ?',
        [content, req.params.id]
    );

    res.redirect(`/post/${post_id}`);
});

// Delete Comment
router.post('/comment/:id/delete', isAuthenticated, async (req, res) => {
    const { post_id } = req.body;
    const db = await openDb();
    
    const comment = await db.get('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    if (!comment) {
        return res.status(404).send('Comment not found');
    }

    // Check if user owns the comment or is a moderator
    if (comment.user_id !== req.session.user.id && req.session.user.role !== 'admin' && req.session.user.role !== 'moderator') {
        return res.status(403).send('Access denied');
    }

    await db.run('UPDATE comments SET is_deleted = 1, content = "[deleted]" WHERE id = ?', [req.params.id]);
    res.redirect(`/post/${post_id}`);
});

// Multer Setup for File Uploads
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Vote on Post
router.post('/post/:id/vote', isAuthenticated, async (req, res) => {
    const { vote_type } = req.body; // 1 for upvote, -1 for downvote
    const db = await openDb();

    const existingVote = await db.get('SELECT * FROM votes WHERE user_id = ? AND post_id = ?', 
        [req.session.user.id, req.params.id]);

    if (existingVote) {
        if (existingVote.vote_type == vote_type) {
            // Remove vote if clicking same button
            await db.run('DELETE FROM votes WHERE user_id = ? AND post_id = ?', 
                [req.session.user.id, req.params.id]);
        } else {
            // Update vote
            await db.run('UPDATE votes SET vote_type = ? WHERE user_id = ? AND post_id = ?',
                [vote_type, req.session.user.id, req.params.id]);
        }
    } else {
        // Create new vote
        await db.run('INSERT INTO votes (user_id, post_id, vote_type) VALUES (?, ?, ?)',
            [req.session.user.id, req.params.id, vote_type]);
    }

    // Update post author's reputation
    const post = await db.get('SELECT user_id FROM posts WHERE id = ?', [req.params.id]);
    const reputation = await db.get('SELECT COALESCE(SUM(v.vote_type), 0) as rep FROM posts p LEFT JOIN votes v ON p.id = v.post_id WHERE p.user_id = ?', [post.user_id]);
    await db.run('UPDATE users SET reputation = ? WHERE id = ?', [reputation.rep, post.user_id]);

    res.json({ success: true });
});

// Bookmark Post
router.post('/post/:id/bookmark', isAuthenticated, async (req, res) => {
    const db = await openDb();

    const existingBookmark = await db.get('SELECT * FROM bookmarks WHERE user_id = ? AND post_id = ?',
        [req.session.user.id, req.params.id]);

    if (existingBookmark) {
        await db.run('DELETE FROM bookmarks WHERE user_id = ? AND post_id = ?',
            [req.session.user.id, req.params.id]);
        res.json({ bookmarked: false });
    } else {
        await db.run('INSERT INTO bookmarks (user_id, post_id) VALUES (?, ?)',
            [req.session.user.id, req.params.id]);
        res.json({ bookmarked: true });
    }
});

// Pin/Unpin Post (Admin/Moderator only)
router.post('/post/:id/pin', isAuthenticated, isModerator, async (req, res) => {
    const db = await openDb();
    const post = await db.get('SELECT is_pinned FROM posts WHERE id = ?', [req.params.id]);
    
    await db.run('UPDATE posts SET is_pinned = ? WHERE id = ?', [post.is_pinned ? 0 : 1, req.params.id]);
    res.redirect(`/post/${req.params.id}`);
});

// Report Post
router.post('/post/:id/report', isAuthenticated, async (req, res) => {
    const { reason } = req.body;
    const db = await openDb();

    await db.run('INSERT INTO reports (reporter_id, post_id, reason) VALUES (?, ?, ?)',
        [req.session.user.id, req.params.id, reason]);

    res.json({ success: true, message: 'Report submitted' });
});

// Report Comment
router.post('/comment/:id/report', isAuthenticated, async (req, res) => {
    const { reason } = req.body;
    const db = await openDb();

    await db.run('INSERT INTO reports (reporter_id, comment_id, reason) VALUES (?, ?, ?)',
        [req.session.user.id, req.params.id, reason]);

    res.json({ success: true, message: 'Report submitted' });
});

// User Profile
router.get('/profile/:username', async (req, res) => {
    const db = await openDb();
    const userProfile = await db.get(`
        SELECT id, username, avatar_url, bio, role, reputation, created_at, last_activity 
        FROM users WHERE username = ?
    `, [req.params.username]);

    if (!userProfile) {
        return res.status(404).send('User not found');
    }

    const posts = await db.all(`
        SELECT posts.*, 
               COALESCE(SUM(votes.vote_type), 0) as vote_count,
               COUNT(DISTINCT comments.id) as comment_count
        FROM posts 
        LEFT JOIN votes ON posts.id = votes.post_id
        LEFT JOIN comments ON posts.id = comments.post_id AND comments.is_deleted = 0
        WHERE posts.user_id = ? AND posts.is_deleted = 0
        GROUP BY posts.id
        ORDER BY posts.created_at DESC
    `, [userProfile.id]);

    // Get follower/following counts
    const followerCount = await db.get('SELECT COUNT(*) as count FROM follows WHERE following_id = ?', [userProfile.id]);
    const followingCount = await db.get('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?', [userProfile.id]);

    // Check if current user is following this profile
    let isFollowing = false;
    if (req.session.user && req.session.user.id !== userProfile.id) {
        const follow = await db.get('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?',
            [req.session.user.id, userProfile.id]);
        isFollowing = !!follow;
    }

    // Format dates
    userProfile.joinedDate = new Date(userProfile.created_at).toLocaleDateString();
    userProfile.lastActivity = new Date(userProfile.last_activity).toLocaleString();
    posts.forEach(post => {
        post.formattedDate = new Date(post.created_at).toLocaleDateString();
        post.preview = post.content.length > 150 ? post.content.substring(0, 150) + '...' : post.content;
    });

    res.render('profile', { 
        profile: userProfile, 
        posts,
        followerCount: followerCount.count,
        followingCount: followingCount.count,
        isFollowing
    });
});

// Follow/Unfollow User
router.post('/user/:id/follow', isAuthenticated, async (req, res) => {
    const db = await openDb();
    const targetUserId = req.params.id;

    if (targetUserId == req.session.user.id) {
        return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const existingFollow = await db.get('SELECT * FROM follows WHERE follower_id = ? AND following_id = ?',
        [req.session.user.id, targetUserId]);

    if (existingFollow) {
        await db.run('DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
            [req.session.user.id, targetUserId]);
        res.json({ following: false });
    } else {
        await db.run('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)',
            [req.session.user.id, targetUserId]);
        
        // Create notification
        await db.run('INSERT INTO notifications (user_id, actor_id, type) VALUES (?, ?, ?)',
            [targetUserId, req.session.user.id, 'follow']);
        
        res.json({ following: true });
    }
});

// Notifications Page
router.get('/notifications', isAuthenticated, async (req, res) => {
    const db = await openDb();
    
    const notifications = await db.all(`
        SELECT n.*, 
               u.username as actor_username,
               u.avatar_url as actor_avatar,
               p.title as post_title
        FROM notifications n
        JOIN users u ON n.actor_id = u.id
        LEFT JOIN posts p ON n.post_id = p.id
        WHERE n.user_id = ?
        ORDER BY n.created_at DESC
        LIMIT 50
    `, [req.session.user.id]);

    // Mark notifications as read
    await db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.session.user.id]);

    notifications.forEach(n => {
        n.formattedDate = new Date(n.created_at).toLocaleString();
    });

    res.render('notifications', { notifications });
});

// Get unread notification count (API)
router.get('/api/notifications/unread', isAuthenticated, async (req, res) => {
    const db = await openDb();
    const result = await db.get('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0', 
        [req.session.user.id]);
    res.json({ count: result.count });
});

// Bookmarks Page
router.get('/bookmarks', isAuthenticated, async (req, res) => {
    const db = await openDb();
    
    const posts = await db.all(`
        SELECT posts.*, 
               users.username, 
               users.avatar_url,
               COALESCE(SUM(votes.vote_type), 0) as vote_count,
               COUNT(DISTINCT comments.id) as comment_count,
               b.created_at as bookmarked_at
        FROM bookmarks b
        JOIN posts ON b.post_id = posts.id
        JOIN users ON posts.user_id = users.id
        LEFT JOIN votes ON posts.id = votes.post_id
        LEFT JOIN comments ON posts.id = comments.post_id AND comments.is_deleted = 0
        WHERE b.user_id = ? AND posts.is_deleted = 0
        GROUP BY posts.id
        ORDER BY b.created_at DESC
    `, [req.session.user.id]);

    posts.forEach(post => {
        post.formattedDate = new Date(post.created_at).toLocaleDateString();
        post.preview = post.content.length > 200 ? post.content.substring(0, 200) + '...' : post.content;
    });

    res.render('bookmarks', { posts });
});

// Admin - Reports Dashboard
router.get('/admin/reports', isAuthenticated, isModerator, async (req, res) => {
    const db = await openDb();
    
    const reports = await db.all(`
        SELECT r.*,
               u.username as reporter_username,
               p.title as post_title,
               p.user_id as post_author_id,
               pa.username as post_author,
               c.content as comment_content,
               c.user_id as comment_author_id,
               ca.username as comment_author
        FROM reports r
        JOIN users u ON r.reporter_id = u.id
        LEFT JOIN posts p ON r.post_id = p.id
        LEFT JOIN users pa ON p.user_id = pa.id
        LEFT JOIN comments c ON r.comment_id = c.id
        LEFT JOIN users ca ON c.user_id = ca.id
        WHERE r.status = 'pending'
        ORDER BY r.created_at DESC
    `);

    reports.forEach(r => {
        r.formattedDate = new Date(r.created_at).toLocaleString();
    });

    res.render('admin-reports', { reports });
});

// Admin - Resolve Report
router.post('/admin/reports/:id/resolve', isAuthenticated, isModerator, async (req, res) => {
    const { action } = req.body; // 'dismiss' or 'delete'
    const db = await openDb();
    
    const report = await db.get('SELECT * FROM reports WHERE id = ?', [req.params.id]);
    
    if (action === 'delete') {
        if (report.post_id) {
            await db.run('UPDATE posts SET is_deleted = 1 WHERE id = ?', [report.post_id]);
        } else if (report.comment_id) {
            await db.run('UPDATE comments SET is_deleted = 1, content = "[deleted by moderator]" WHERE id = ?', [report.comment_id]);
        }
    }
    
    await db.run('UPDATE reports SET status = ? WHERE id = ?', [action === 'delete' ? 'deleted' : 'dismissed', req.params.id]);
    res.redirect('/admin/reports');
});

// Settings Page
router.get('/settings', isAuthenticated, (req, res) => {
    res.render('settings', { user: req.session.user });
});

// Update Settings
router.post('/settings', isAuthenticated, upload.single('avatar'), async (req, res) => {
    const { bio } = req.body;
    const db = await openDb();

    let avatarUrl = req.session.user.avatar_url;
    if (req.file) {
        avatarUrl = '/uploads/' + req.file.filename;
    }

    await db.run(
        'UPDATE users SET bio = ?, avatar_url = ? WHERE id = ?',
        [bio, avatarUrl, req.session.user.id]
    );

    // Update session
    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', [req.session.user.id]);
    req.session.user = updatedUser;

    res.redirect(`/profile/${updatedUser.username}`);
});

module.exports = router;
