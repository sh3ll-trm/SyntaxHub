# 🚀 Quick Reference Guide

## One-Page Cheat Sheet for SyntaxHub

---

## ⚡ Quick Start

```bash
npm install
npm start
# Open: http://localhost:3000
```

---

## 👤 Create Admin

```bash
sqlite3 database.sqlite
```
```sql
UPDATE users SET role = 'admin' WHERE username = 'yourusername';
.exit
```

---

## 📍 Key URLs

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Main feed with search & filters |
| Create Post | `/create-post` | New post form |
| Post Detail | `/post/:id` | View single post |
| Profile | `/profile/:username` | User profile |
| Notifications | `/notifications` | Activity feed |
| Bookmarks | `/bookmarks` | Saved posts |
| Admin Reports | `/admin/reports` | Moderation dashboard |
| Settings | `/settings` | User settings |

---

## 🎯 Feature Quick Access

### Voting
- **Where**: Post detail page
- **Action**: Click ↑ or ↓ buttons
- **Effect**: Updates reputation

### Bookmarking
- **Where**: Post cards and detail page
- **Action**: Click bookmark icon
- **View**: Go to `/bookmarks`

### Following
- **Where**: User profiles
- **Action**: Click "Follow" button
- **Effect**: See follower count increase

### Commenting
- **Where**: Post detail page
- **Reply**: Click "Reply" on any comment
- **Edit**: Click "Edit" on your comments

### Pinning (Admin/Mod)
- **Where**: Post detail page
- **Action**: Click "Pin" button
- **Effect**: Post appears at top of feed

### Reporting
- **Where**: Posts and comments
- **Action**: Click "Report" button
- **Review**: Admin dashboard at `/admin/reports`

---

## 🔍 Search & Filter

### Search
```
Homepage → Search bar → Type query → Submit
```

### Category Filter
```
Homepage → Category dropdown → Select category
```

### Sort Options
- **Newest**: Latest posts first
- **Popular**: Most upvoted
- **Discussed**: Most comments
- **Views**: Most viewed

---

## 📊 Database Tables

```
users              posts              comments
categories         post_categories    votes
bookmarks          follows            notifications
reports            sessions
```

---

## 🎨 User Roles

| Role | Permissions |
|------|-------------|
| **User** | Create, edit own content, vote, comment |
| **Moderator** | User + pin posts, delete any content |
| **Admin** | Moderator + full system access |

---

## 🔐 Key Routes

### Public
- `GET /` - Homepage
- `GET /register` - Sign up
- `GET /login` - Sign in
- `GET /post/:id` - View post (increments views)

### Authenticated
- `POST /post` - Create post
- `POST /post/:id/vote` - Vote (API)
- `POST /post/:id/bookmark` - Bookmark (API)
- `POST /user/:id/follow` - Follow (API)
- `GET /notifications` - Notifications

### Moderator
- `POST /post/:id/pin` - Pin/unpin
- `GET /admin/reports` - Reports dashboard
- `POST /admin/reports/:id/resolve` - Handle report

---

## 💻 Code Snippets

### Check User Role in View
```html
<% if (user && user.role === 'admin') { %>
  <!-- Admin only content -->
<% } %>
```

### Add New Category (SQL)
```sql
INSERT INTO categories (name, slug, description) 
VALUES ('Ruby', 'ruby', 'Ruby programming');
```

### Query Posts with Votes
```javascript
const posts = await db.all(`
  SELECT posts.*, 
         COALESCE(SUM(votes.vote_type), 0) as vote_count
  FROM posts 
  LEFT JOIN votes ON posts.id = votes.post_id
  GROUP BY posts.id
`);
```

---

## 🎨 CSS Classes

### Buttons
- `.btn` `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button
- `.btn-danger` - Delete button
- `.btn-icon` - Icon button
- `.btn-text` - Text button

### Cards
- `.glass` - Glassmorphism effect
- `.post-card` - Post card
- `.comment` - Comment card

### Badges
- `.badge-admin` - Admin badge
- `.badge-mod` - Moderator badge
- `.category-tag` - Category badge
- `.pin-badge` - Pin indicator

### Stats
- `.vote-buttons` - Vote UI
- `.post-stats` - Stats display
- `.stat` - Individual stat

---

## 📱 Responsive Breakpoints

```css
@media (max-width: 768px) {
  /* Mobile styles */
}
```

---

## 🔧 Configuration

### Port
```javascript
// server.js
const PORT = process.env.PORT || 3000;
```

### Session Secret
```javascript
secret: process.env.SESSION_SECRET || 'your-secret-key'
```

### Database Location
```
./database.sqlite
./sessions.sqlite
```

---

## 🐛 Troubleshooting

### Port in Use
```bash
lsof -i :3000
kill -9 <PID>
```

### Reset Database
```bash
rm database.sqlite sessions.sqlite
npm start
```

### Database Locked
- Close SQLite browser tools
- Restart server

---

## 📦 Dependencies

```json
{
  "express": "Web framework",
  "ejs": "Templates",
  "sqlite3": "Database",
  "bcrypt": "Passwords",
  "multer": "File uploads",
  "marked": "Markdown",
  "dompurify": "XSS prevention",
  "express-session": "Sessions"
}
```

---

## 🎯 Testing Checklist

- [ ] Register & login
- [ ] Create post with categories
- [ ] Vote on posts
- [ ] Add comments & replies
- [ ] Edit content
- [ ] Bookmark posts
- [ ] Follow users
- [ ] Check notifications
- [ ] Search & filter
- [ ] Test as admin

---

## 🚀 Production Deployment

1. Set environment variables
2. Use PostgreSQL/MySQL
3. Enable HTTPS
4. Add rate limiting
5. Set up backups
6. Configure CDN
7. Add monitoring

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| README.md | Project overview |
| FEATURES.md | Feature details |
| SETUP.md | Installation guide |
| IMPLEMENTATION_SUMMARY.md | Complete summary |
| QUICK_REFERENCE.md | This file |

---

## 💡 Pro Tips

✅ Use markdown for rich posts
✅ Pin important announcements
✅ Respond to reports quickly
✅ Follow active users
✅ Create quality content
✅ Engage with comments
✅ Use categories effectively
✅ Check notifications regularly

---

## 🎊 Feature Count

**18 Major Features Implemented:**

1. Categories/Tags
2. Voting System
3. Reputation
4. View Counter
5. Search
6. Sorting
7. Pagination
8. Post Edit/Delete
9. Comment Edit/Delete
10. Nested Comments
11. Bookmarks
12. Follow Users
13. Notifications
14. Post Pinning
15. Report System
16. User Roles
17. Activity Tracking
18. Markdown Preview

---

## 🔗 Quick Links

- **GitHub**: Add your repository
- **Demo**: http://localhost:3000
- **API Docs**: Check routes in `routes/main.js`
- **Database**: `database.sqlite`

---

## ⚡ Common Tasks

### Add Category
```sql
INSERT INTO categories (name, slug, description) 
VALUES ('Name', 'slug', 'Description');
```

### Promote to Moderator
```sql
UPDATE users SET role = 'moderator' WHERE username = 'user';
```

### View All Reports
```sql
SELECT * FROM reports WHERE status = 'pending';
```

### Check User Reputation
```sql
SELECT username, reputation FROM users ORDER BY reputation DESC;
```

### Most Popular Posts
```sql
SELECT p.title, COUNT(v.id) as votes 
FROM posts p 
LEFT JOIN votes v ON p.id = v.post_id 
GROUP BY p.id 
ORDER BY votes DESC;
```

---

## 🎨 Color Scheme

```css
--bg-color: #0f172a
--primary: #3b82f6 (blue)
--accent: #8b5cf6 (purple)
--success: #22c55e (green)
--danger: #ef4444 (red)
--warning: #fbbf24 (yellow)
```

---

## 📞 Support

- Read documentation files
- Check code comments
- Review database schema
- Test features hands-on

---

**Keep this file handy for quick reference! 📌**
