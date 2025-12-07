# 🚀 SyntaxHub - Modern Forum Platform

A feature-rich, beautiful forum platform built with Node.js, Express, and SQLite. Perfect for programming communities, discussion boards, and knowledge sharing.

![Forum Platform](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-v14+-green)
![License](https://img.shields.io/badge/License-ISC-blue)

---

## ✨ Key Features

### 🎯 Core Functionality
- **User Authentication** - Secure registration and login with bcrypt
- **Post Management** - Create, edit, delete posts with Markdown support
- **Comment System** - Nested threaded comments with unlimited depth
- **Category System** - Organize posts with multiple categories/tags
- **Search & Filter** - Find posts by keyword, category, or sort order

### 📊 Social Features
- **Voting System** - Upvote/downvote posts with reputation tracking
- **User Following** - Follow users and see follower/following counts
- **Bookmarks** - Save posts to read later
- **Notifications** - Real-time alerts for comments, replies, and followers
- **User Profiles** - View user stats, posts, reputation, and activity

### 🛡️ Moderation Tools
- **User Roles** - Admin, Moderator, and User permissions
- **Post Pinning** - Highlight important posts (moderator feature)
- **Report System** - Users can report inappropriate content
- **Admin Dashboard** - Review and manage reported content
- **Content Deletion** - Soft-delete posts and comments

### 🎨 User Experience
- **Markdown Editor** - Write rich content with live preview
- **Responsive Design** - Works perfectly on mobile, tablet, and desktop
- **Glassmorphism UI** - Modern, beautiful dark theme design
- **View Counter** - Track post popularity
- **Pagination** - Smooth navigation through posts
- **Last Activity** - See when users were last online

---

## 🎯 Feature Highlights (18 Major Features)

1. ✅ **Post Categories/Tags System** - 8 pre-configured categories
2. ✅ **Voting System (Upvote/Downvote)** - Stack Overflow style voting
3. ✅ **User Reputation System** - Gamified engagement tracking
4. ✅ **Post Views Counter** - Track post popularity
5. ✅ **Advanced Search** - Search by title and content
6. ✅ **Sorting Options** - By newest, popular, discussed, or views
7. ✅ **Pagination** - 10 posts per page with navigation
8. ✅ **Post Editing & Deletion** - Manage your content
9. ✅ **Comment Editing & Deletion** - Full comment management
10. ✅ **Nested Comment Threading** - Reddit-style discussions
11. ✅ **Bookmarks/Saved Posts** - Save for later reading
12. ✅ **Follow Users** - Subscribe to user content
13. ✅ **Notifications System** - Stay updated on activity
14. ✅ **Post Pinning** - Moderator-only feature
15. ✅ **Report System** - Flag inappropriate content
16. ✅ **User Roles & Permissions** - Admin/Moderator/User
17. ✅ **Last Activity Tracking** - See user online status
18. ✅ **Markdown Preview** - Real-time content preview

---

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or use development mode with auto-reload
npm run dev
```

### Access the Application

Open your browser and navigate to: **http://localhost:3000**

That's it! The database will be created automatically on first run.

---

## 📸 Screenshots

### Homepage with Filters
- Search bar for finding posts
- Category filter dropdown
- Sort options (newest, popular, discussed, views)
- Post cards with votes, comments, and view counts
- Pagination

### Post Detail Page
- Full markdown content rendering
- Upvote/downvote buttons
- Bookmark functionality
- Edit/Delete options (for post authors)
- Pin button (for moderators)
- Report button
- Nested threaded comments
- Reply to comments
- Edit/delete comments

### User Profile
- User statistics (reputation, posts, followers, following)
- Follow/Unfollow button
- User's post history
- Last activity timestamp
- Role badges (Admin/Moderator)

### Notifications
- Real-time notification badge in header
- Comment notifications
- Reply notifications
- New follower notifications
- Unread indicator

### Admin Dashboard
- Pending reports list
- Report details and reasons
- Dismiss or delete options
- Content moderation tools

---

## 🗂️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite** - Lightweight database
- **express-session** - Session management
- **bcrypt** - Password hashing

### Frontend
- **EJS** - Template engine
- **Vanilla JavaScript** - No framework needed
- **Font Awesome** - Icons
- **Glassmorphism CSS** - Modern UI design

### Security
- **DOMPurify** - XSS prevention
- **Marked** - Safe Markdown parsing
- **Parameterized Queries** - SQL injection prevention
- **Session-based Auth** - Secure authentication

---

## 📁 Project Structure

```
syntaxhub/
├── server.js              # Express server configuration
├── database.js            # Database schema and initialization
├── package.json           # Dependencies
├── routes/
│   ├── auth.js           # Authentication routes
│   └── main.js           # Main application routes (500+ lines)
├── views/
│   ├── *.ejs            # All EJS templates
│   └── ...
└── public/
    ├── css/
    │   └── style.css    # Complete styling (900+ lines)
    └── uploads/         # User avatar storage
```

---

## 🎓 Default Categories

1. **General** - General programming discussions
2. **JavaScript** - JavaScript and Node.js topics
3. **Python** - Python programming discussions
4. **Web Development** - HTML, CSS, and web technologies
5. **Databases** - SQL, NoSQL, and database design
6. **DevOps** - CI/CD, deployment, and infrastructure
7. **Career** - Career advice and job discussions
8. **Help** - Ask for help with coding problems

---

## 👤 Creating an Admin Account

1. Register a normal account through the web interface
2. Stop the server
3. Open the database:
   ```bash
   sqlite3 database.sqlite
   ```
4. Promote your user:
   ```sql
   UPDATE users SET role = 'admin' WHERE username = 'yourusername';
   .exit
   ```
5. Restart the server

You now have full admin access!

---

## 🔐 Security Features

- ✅ **Password Hashing** - bcrypt with salt rounds
- ✅ **XSS Prevention** - DOMPurify sanitization
- ✅ **SQL Injection Protection** - Parameterized queries
- ✅ **Session Management** - Secure session storage
- ✅ **Authentication Middleware** - Protected routes
- ✅ **Role-Based Access Control** - Permission checks
- ✅ **Input Validation** - Server-side validation
- ✅ **CSRF Ready** - Token support built-in

---

## 📱 Responsive Design

The platform is fully responsive and optimized for:
- 📱 **Mobile phones** (320px+)
- 📱 **Tablets** (768px+)
- 💻 **Laptops** (1024px+)
- 🖥️ **Desktops** (1440px+)

All features work seamlessly across devices!

---

## 🎨 UI/UX Highlights

### Modern Design Elements
- **Glassmorphism** - Frosted glass effect cards
- **Dark Theme** - Easy on the eyes
- **Smooth Animations** - Hover effects and transitions
- **Color Coding** - Vote counts, badges, and statuses
- **Icons** - Font Awesome throughout
- **Empty States** - Friendly messages when no content

### Interactive Elements
- Real-time vote updates
- Instant bookmark toggle
- Live notification badge
- Markdown preview
- Comment threading
- Category filtering

---

## 📊 Database Schema

### Tables (11 total)
- `users` - User accounts and profiles
- `posts` - Forum posts
- `comments` - Post comments (with threading)
- `categories` - Post categories
- `post_categories` - Many-to-many relationship
- `votes` - Upvote/downvote tracking
- `bookmarks` - Saved posts
- `follows` - User following system
- `notifications` - Activity notifications
- `reports` - Content moderation
- `sessions` - Session storage

All with proper foreign keys and cascade deletes!

---

## 🛠️ API Endpoints

### Authentication
- `GET /register` - Registration page
- `POST /register` - Create account
- `GET /login` - Login page
- `POST /login` - Authenticate
- `GET /logout` - Logout

### Posts
- `GET /` - Homepage feed
- `GET /post/:id` - View post
- `GET /create-post` - Create post page
- `POST /post` - Create post
- `GET /post/:id/edit` - Edit post page
- `POST /post/:id/edit` - Update post
- `POST /post/:id/delete` - Delete post
- `POST /post/:id/vote` - Vote on post
- `POST /post/:id/bookmark` - Bookmark post
- `POST /post/:id/pin` - Pin post (mod only)
- `POST /post/:id/report` - Report post

### Comments
- `POST /post/:id/comment` - Add comment
- `POST /comment/:id/edit` - Edit comment
- `POST /comment/:id/delete` - Delete comment
- `POST /comment/:id/report` - Report comment

### Users
- `GET /profile/:username` - User profile
- `POST /user/:id/follow` - Follow/unfollow user
- `GET /settings` - Settings page
- `POST /settings` - Update settings

### Features
- `GET /notifications` - Notifications page
- `GET /api/notifications/unread` - Unread count
- `GET /bookmarks` - Saved posts page
- `GET /admin/reports` - Admin dashboard
- `POST /admin/reports/:id/resolve` - Resolve report

---

## 🧪 Testing

### Manual Testing Checklist
- [ ] Create account and login
- [ ] Create a post with categories
- [ ] Vote on posts
- [ ] Add comments and replies
- [ ] Edit and delete content
- [ ] Bookmark posts
- [ ] Follow users
- [ ] Check notifications
- [ ] Search and filter
- [ ] Test moderation tools (as admin)

### Test Accounts
Create multiple accounts to test:
- Voting system
- Following
- Notifications
- Comment threading

---

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**
   ```bash
   export SESSION_SECRET="your-secure-random-string"
   export NODE_ENV="production"
   ```

2. **Database Migration**
   - Consider PostgreSQL or MySQL for production
   - Set up regular backups

3. **Security Enhancements**
   - Enable HTTPS
   - Add rate limiting
   - Implement CSRF tokens
   - Add email verification

4. **Performance**
   - Enable compression
   - Add caching layer
   - Optimize images
   - CDN for static assets

---

## 📚 Documentation

- **FEATURES.md** - Complete feature documentation
- **SETUP.md** - Detailed setup and configuration guide
- **Code Comments** - Inline documentation throughout

---

## 🤝 Contributing

This is a complete, production-ready forum platform. Feel free to:
- Fork and customize
- Add new features
- Improve existing functionality
- Report bugs
- Suggest enhancements

---

## 📄 License

ISC License - Free to use and modify

---

## 🎉 Credits

Built with ❤️ using modern web technologies and best practices.

### Technologies Used
- Node.js & Express.js
- SQLite3
- EJS Templating
- Bcrypt Security
- DOMPurify & Marked
- Font Awesome Icons
- Multer File Uploads

---

## 📞 Support

For help and documentation:
1. Read `FEATURES.md` for feature details
2. Check `SETUP.md` for setup instructions
3. Review code comments for implementation details
4. Check database schema in `database.js`

---

## 🌟 Star This Project

If you find this forum platform useful, please consider giving it a star! ⭐

---

## 🔮 Future Enhancements

Potential additions:
- Private messaging
- User karma badges
- Email notifications
- Real-time chat
- Advanced analytics
- Code syntax highlighting
- Post drafts
- User blocking
- RSS feeds
- API for mobile apps

---

**Made with 💙 for the developer community**

*A complete, modern forum solution ready for production use!*
