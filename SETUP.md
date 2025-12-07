# SyntaxHub - Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the server**
   ```bash
   npm start
   ```

3. **Access the application**
   - Open your browser and go to: `http://localhost:3000`

### Development Mode (with auto-reload)
```bash
npm run dev
```

---

## 👤 Creating Your First Admin Account

1. **Register a new account** through the web interface at `/register`

2. **Stop the server** (Ctrl+C)

3. **Open the database** and promote your user to admin:
   ```bash
   sqlite3 database.sqlite
   ```

4. **Run this SQL command** (replace 'yourusername' with your actual username):
   ```sql
   UPDATE users SET role = 'admin' WHERE username = 'yourusername';
   .exit
   ```

5. **Restart the server**
   ```bash
   npm start
   ```

You now have admin access! You'll see:
- Admin badge on your profile
- Access to Reports dashboard
- Ability to pin/unpin posts
- Delete any content

---

## 🗂️ Database Schema

The application automatically creates the following tables:

### Core Tables
- **users**: User accounts with roles and reputation
- **posts**: Forum posts with voting and view tracking
- **comments**: Nested comments with threading support
- **categories**: Post categories/tags

### Relationship Tables
- **post_categories**: Links posts to categories (many-to-many)
- **votes**: Tracks upvotes/downvotes on posts
- **bookmarks**: User's saved posts
- **follows**: User following relationships

### Feature Tables
- **notifications**: User activity notifications
- **reports**: Content moderation reports
- **sessions**: User session management

---

## 🎨 Default Categories

The system comes with 8 pre-configured categories:
1. General
2. JavaScript
3. Python
4. Web Development
5. Databases
6. DevOps
7. Career
8. Help

You can add more categories directly in the database:
```sql
INSERT INTO categories (name, slug, description) 
VALUES ('Ruby', 'ruby', 'Ruby and Rails discussions');
```

---

## 🔧 Configuration

### Changing the Port
Edit `server.js`:
```javascript
const PORT = process.env.PORT || 3000; // Change 3000 to your preferred port
```

### Session Secret
For production, set a secure session secret:
```javascript
// In server.js
secret: process.env.SESSION_SECRET || 'your-secret-key'
```

Then set environment variable:
```bash
export SESSION_SECRET="your-very-secure-random-string"
```

### Database Location
The SQLite databases are stored in the project root:
- `database.sqlite` - Main application data
- `sessions.sqlite` - Session storage

To reset the database, simply delete these files and restart the server.

---

## 📁 Project Structure

```
syntaxhub/
├── database.js           # Database initialization and schema
├── server.js            # Express server setup
├── package.json         # Dependencies and scripts
├── routes/
│   ├── auth.js         # Authentication routes
│   └── main.js         # Main application routes
├── views/
│   ├── header.ejs      # Header with navigation
│   ├── footer.ejs      # Footer
│   ├── index.ejs       # Homepage feed
│   ├── post.ejs        # Single post view
│   ├── create-post.ejs # Create new post
│   ├── edit-post.ejs   # Edit existing post
│   ├── profile.ejs     # User profile
│   ├── notifications.ejs # Notifications page
│   ├── bookmarks.ejs   # Saved posts
│   ├── admin-reports.ejs # Admin reports dashboard
│   ├── login.ejs       # Login page
│   ├── register.ejs    # Registration page
│   └── settings.ejs    # User settings
└── public/
    ├── css/
    │   └── style.css   # All styles
    └── uploads/        # User avatars
        └── default-avatar.png
```

---

## 🧪 Testing Features

### Test Voting System
1. Create a post
2. Open in incognito/private window
3. Login with different account
4. Vote on the post
5. Check reputation on original poster's profile

### Test Notifications
1. Create a post with User A
2. Login as User B
3. Comment on User A's post
4. Login back as User A
5. Check notification bell (red badge should appear)

### Test Following
1. Go to another user's profile
2. Click "Follow" button
3. Check their follower count increases
4. Check your following count on your profile

### Test Moderation
1. Set your account to admin (see above)
2. Create a test post
3. Pin it (it should appear at top of feed)
4. Test reporting system
5. View reports in admin dashboard

---

## 🐛 Troubleshooting

### Database Locked Error
- Close any SQLite browser tools
- Restart the server

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000
# Kill the process
kill -9 <PID>
```

### Missing Dependencies
```bash
npm install
```

### Reset Database
```bash
rm database.sqlite sessions.sqlite
npm start
# Database will be recreated automatically
```

### Avatar Upload Issues
Make sure `public/uploads/` directory exists and is writable:
```bash
mkdir -p public/uploads
chmod 755 public/uploads
```

---

## 🔒 Security Notes

### For Development
- Default session secret is fine
- SQLite database is suitable

### For Production
1. **Use environment variables** for secrets
2. **Use PostgreSQL or MySQL** instead of SQLite
3. **Enable HTTPS**
4. **Set secure cookie options**
5. **Add rate limiting**
6. **Implement CSRF protection**
7. **Add email verification**
8. **Set up backup system**

---

## 📚 Dependencies

### Core
- **express**: Web framework
- **ejs**: Template engine
- **sqlite3**: Database driver
- **express-session**: Session management

### Security
- **bcrypt**: Password hashing
- **dompurify**: XSS prevention
- **marked**: Markdown parsing

### File Uploads
- **multer**: File upload handling

---

## 🎯 Next Steps

1. ✅ Start the server
2. ✅ Create your admin account
3. ✅ Create some test posts
4. ✅ Explore all features
5. ✅ Customize categories
6. ✅ Invite users
7. ✅ Moderate content
8. 🚀 Launch your community!

---

## 💡 Tips

- **Create quality content** to attract users
- **Pin important announcements** using admin tools
- **Respond to reports quickly** to maintain community health
- **Follow active users** to encourage engagement
- **Use categories** to organize discussions
- **Enable markdown preview** when writing posts

---

## 📞 Support

For issues or questions:
- Check `FEATURES.md` for feature documentation
- Review the code comments in `routes/main.js`
- Examine the database schema in `database.js`

---

## 🎉 Enjoy Your Forum!

You now have a fully-featured, modern forum platform with:
- 18+ major features
- Beautiful UI with glassmorphism design
- Complete moderation tools
- Social features (voting, following, notifications)
- Advanced search and filtering
- Mobile-responsive design

Happy coding! 🚀
