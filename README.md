# 🛡️ BuddyScript - High-Scale Social Media Backend

This is the robust, production-grade backend powering the **BuddyScript** social feed application, built as part of the **Appifylab Full-Stack Selection Task**.

---

## 🚀 Key Features

### 📡 Post & Feed Management
- **Cursor-Based Pagination**: High-performance feed retrieval using `_id` offsets to handle millions of posts without query degradation.
- **Dynamic Privacy Filter**: Real-time filtering based on post privacy levels and authorship.
- **Real-Time Interaction States**: On-the-fly calculation of `isLiked` for every feed item based on the authenticated context.

### 💬 Deep Commenting Engine
- **Hierarchical Threading**: Support for Comments and Nested Replies with high-consistency data mapping.
- **Atomic Counters**: Uses MongoDB atomic `$inc` updates for `likesCount`, `commentsCount`, and `repliesCount` to prevent race conditions during heavy interaction.

### 🔒 Security & Performance
- **Secure Authentication**: JWT-based session management delivered via secure, HTTP-only cookies (`buddy_script_token`).
- **Global Protections**: Integrated **Helmet.js** for secure headers, **CORS** for cross-origin isolation, and standard **Spam Rate Limiters** to prevent automated abuse.
- **Relational-Style Scale**: Migrated from embedded arrays to dedicated interaction models (`Like`, `Comment`, `Reply`) to avoid BSON size limits and improve read/write scalability.

---

## 🛠️ Technical Stack

- **Runtime**: Node.js v20+
- **Framework**: Express.js (TypeScript)
- **Database**: MongoDB with Mongoose ODM
- **Media**: Cloudinary integration for secure image persistence.
- **Authentication**: JsonWebToken (JWT) + Bcrypt.js for password security.

---

## ⚡ Deployment & Running

### 1. Environment Configuration
Create a `.env` in the root and add:
```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/buddy_script
JWT_SECRET=your_super_secret_key
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm start
```
*Note: Uses `ts-node` for real-time execution.*

---

## 📁 Module-Based Structure
The backend follows a **Modular Clean Architecture**:
- `src/modules/users`: Profile, Auth, and Account logic.
- `src/modules/posts`: Feed, Content creation, and Privacy filters.
- `src/modules/likes`: Centralized like interaction for posts, comments, and replies.
- `src/modules/comments`: Multi-level commenting and reply logic.
- `src/middleware`: Auth validation, rate-limiting, and error handlers.

---

## 📊 Database Schema Strategy
To support millions of likes and comments:
- **`Like` Model**: Decoupled from Posts/Comments to allow high-concurrency writing and efficient aggregation.
- **`Comment/Reply` Models**: Normalized to allow independent scaling and faster retrieval per post.
- **Atomic Operations**: All counters are modified via `$inc` within Mongoose sessions where needed for transaction safety.

---

## 📝 Author
Developed as part of the **Appifylab Selection Task**.
