# ✦ SocialSpark — Mini Social Media Platform

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat&logo=mongodb) ![JWT](https://img.shields.io/badge/Auth-JWT%20Tokens-000000?style=flat&logo=jsonwebtokens) ![Frontend](https://img.shields.io/badge/Frontend-Vanilla%20JS%20SPA-F7DF1E?style=flat&logo=javascript) ![License](https://img.shields.io/badge/License-MIT-blue?style=flat)

SocialSpark is a full-stack, lightweight social networking Single Page Application (SPA) built with a decoupled Node.js and Express REST API backend and a zero-framework, high-performance vanilla JavaScript frontend. It delivers real-time feed updates, bidirectional follower graphs, post creation, nested comment threads, and optimistic like/unlike interactions with instant UI feedback. Built for the CodeAlpha Full Stack Development Internship.

The platform allows users to:
- Register and authenticate securely via JSON Web Tokens and Bcrypt password encryption
- Create, read, and delete short-form social posts with dynamic relative timestamps
- Interact with posts via instant like counters and threaded comments
- Build social networks via follow/unfollow functionality with live counter updates
- Customize personal user profiles with biographical summaries and post feeds

---

## 📌 Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Schemas](#database-schemas)
- [API Endpoints](#api-endpoints)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Application Workflow](#application-workflow)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [Author](#author)

---

## 📖 Overview

Modern web applications often suffer from over-engineering and unnecessary dependency overhead. SocialSpark demonstrates that high-density social features—including real-time follow graph mutations, dynamic comment trees, and responsive dark-mode feeds—can be engineered cleanly using a decoupled MVC architecture on the backend and pure, framework-free DOM manipulation on the client.

- **Client Experience:** A single-page application with zero bundle build steps, instant load times, clean dark-mode typography, and reactive DOM hydration.
- **RESTful API Backend:** Modular Express.js controllers isolating authentication, user graphs, posts, and comments behind JWT route guards.
- **Relational Integrity in MongoDB:** Utilizes Mongoose ObjectId referencing and aggregation to model bidirectional follower relationships and populate author metadata.

---

## ✨ Core Features

### 👤 Authentication & Profiles
- Secure registration and login with input sanitation
- Bcrypt password hashing (10 salt rounds)
- JWT token persistence with automatic request header authorization
- User profile dashboards featuring post counts, follower tallies, and bio editing

### 📝 Post Feed & Interactions
- Chronological public post stream with author metadata
- Rich post creation (up to 500 characters) with real-time character counting
- Optimistic like/unlike toggling preventing redundant page reloads
- Author-restricted deletion permissions

### 💬 Threaded Discussion
- Per-post comment threads with timestamp formatting
- Direct comment submission and author-controlled deletion
- Dynamic DOM insertion without full feed refetching

### 🤝 Social Follow Graph
- Follow and unfollow any creator on the platform
- Instant live updates to both target user's `followers` count and active user's `following` count
- Filterable user directory for network discovery

---

## 🛠 Tech Stack

### Frontend Architecture
| Technology | Specification | Purpose |
|---|---|---|
| HTML5 | Semantic DOM | Lightweight SPA markup shell |
| CSS3 | Custom Dark Mode | Responsive flexbox and grid styling with smooth transitions |
| JavaScript | ES6+ Vanilla | Reactive fetch requests, DOM manipulation, and state routing |

### Backend & API
| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ / 20+ | Asynchronous server runtime |
| Express.js | 4.x | RESTful routing and middleware engine |
| Mongoose | 7.x | Schema modeling and relational query population |
| jsonwebtoken | Latest | Stateless cryptographic token signing and verification |
| bcryptjs | Latest | One-way salt password hashing |
| dotenv | Latest | Environment variable isolation |

### Database & Storage
| Technology | Type | Purpose |
|---|---|---|
| MongoDB | Document DB | Collections for Users, Posts, and Comments |

---

## 🧠 Architecture

```
┌──────────────────────────────────────────────┐
│           Vanilla JS SPA Client              │
│  (index.html + style.css + app.js)           │
│  ├── LocalStorage JWT Cache                  │
│  └── Dynamic DOM Event Listeners             │
└──────────────────────┬───────────────────────┘
                       │
                       │ Fetch API HTTP Requests (Bearer Token)
                       ▼
┌──────────────────────────────────────────────────────────────┐
│                  Express.js Backend Server                   │
│  ├── CORS & JSON Middleware                                  │
│  │                                                           │
│  ├── Authentication Guard (middleware/auth.js)               │
│  │   └── Decodes Bearer token → Attaches req.user            │
│  │                                                           │
│  └── Modular Route Controllers                               │
│      ├── authController (/api/auth)                          │
│      ├── userController (/api/users)                         │
│      ├── postController (/api/posts)                         │
│      └── commentController (/api/comments)                   │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼ Mongoose Queries & Populations
┌──────────────────────────────────────────────┐
│             MongoDB Database                 │
│  ├── users (username, bio, followers, etc.)  │
│  ├── posts (userId, content, likes)          │
│  └── comments (userId, postId, content)      │
└──────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```text
Task2Code-Alpha/
├── README.md                            # Comprehensive project documentation
├── package.json                         # Node dependencies & script runners
├── server.js                            # Express application bootstrap
├── .env                                 # Local environment configuration
├── .gitignore
│
├── controllers/                         # Business logic & database operations
│   ├── authController.js                # Register, login, me
│   ├── userController.js                # Profile views, follow/unfollow logic
│   ├── postController.js                # Post CRUD & like toggle
│   └── commentController.js             # Comment creation & deletion
│
├── middleware/                          # Route access control
│   └── auth.js                          # JWT bearer verification middleware
│
├── models/                              # Mongoose entity schemas
│   ├── User.js                          # User account & social relations
│   ├── Post.js                          # Social post schema
│   └── Comment.js                       # Post comment schema
│
├── routes/                              # REST API endpoint definitions
│   ├── auth.js                          # /api/auth routes
│   ├── users.js                         # /api/users routes
│   ├── posts.js                         # /api/posts routes
│   └── comments.js                      # /api/comments routes
│
└── frontend/                            # Static client single page application
    ├── index.html                       # HTML application shell
    ├── style.css                        # Modern dark-mode aesthetic
    └── app.js                           # Client API calls & DOM hydration
```

---

## 🗃️ Database Schemas

### Users Collection
| Field | Type | Constraints | Description |
|---|---|---|---|
| `username` | String | Unique, 3–30 chars | Display identity |
| `email` | String | Unique, Validated | Login credential |
| `password` | String | Bcrypt hashed | Encrypted password |
| `bio` | String | Max 200 chars | Profile summary |
| `followers` | `[ObjectId]` | Ref: User | Array of user IDs following this profile |
| `following` | `[ObjectId]` | Ref: User | Array of user IDs followed by this profile |

### Posts Collection
| Field | Type | Constraints | Description |
|---|---|---|---|
| `userId` | ObjectId | Ref: User, Required | Post author |
| `content` | String | Max 500 chars | Body text |
| `likes` | `[ObjectId]` | Ref: User | Array of users who liked this post |
| `createdAt` | Date | Default: Now | Publication timestamp |

### Comments Collection
| Field | Type | Constraints | Description |
|---|---|---|---|
| `userId` | ObjectId | Ref: User, Required | Comment author |
| `postId` | ObjectId | Ref: Post, Required | Associated post |
| `content` | String | Max 300 chars | Comment body text |
| `createdAt` | Date | Default: Now | Publication timestamp |

---

## 🔌 API Endpoints

### 1. Authentication (`/api/auth`)
| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `GET` | `/api/auth/me` | Authenticated | Retrieve active authenticated user |

### 2. Users & Social Graph (`/api/users`)
| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/users` | Public | List all registered users |
| `GET` | `/api/users/:id` | Public | Retrieve user profile & authored posts |
| `PUT` | `/api/users/profile` | Authenticated | Update bio information |
| `PUT` | `/api/users/:id/follow` | Authenticated | Toggle follow/unfollow status |

### 3. Posts (`/api/posts`)
| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/posts` | Public | Retrieve chronological post feed |
| `POST` | `/api/posts` | Authenticated | Publish a new post |
| `GET` | `/api/posts/:id` | Public | Retrieve single post & comments |
| `PUT` | `/api/posts/:id/like` | Authenticated | Toggle like/unlike |
| `DELETE` | `/api/posts/:id` | Authenticated | Delete own post |

### 4. Comments (`/api/comments`)
| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/api/comments/:postId` | Authenticated | Add comment to a post |
| `GET` | `/api/comments/:postId` | Public | Retrieve all comments for a post |
| `DELETE` | `/api/comments/:id` | Authenticated | Delete own comment |

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18.0+
- MongoDB instance running locally (`mongodb://localhost:27017`) or MongoDB Atlas URI
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/Mumuksh-Jain/Task2Code-Alpha.git
cd Task2Code-Alpha
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
Create `.env` in the root directory (see [Environment Variables](#environment-variables)):

```bash
# Start in development mode with nodemon
npm run dev

# Or start in production
npm start
```

### 4. Access the Application
Open your browser and navigate to: `http://localhost:5000`

---

## 🔑 Environment Variables

Create `.env` in the project root:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/mini-social-media
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server listener port (Default: `5000`) |
| `MONGO_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Secret cryptographic key for signing JWT tokens |
| `JWT_EXPIRES_IN` | No | Token expiration duration (Default: `7d`) |

---

## 🔄 Application Workflow

1. **User Sign Up:** User submits username, email, and password. The server hashes the password with Bcrypt and returns a signed JWT stored in the browser's `localStorage`.
2. **Feed Loading:** On page load, `app.js` fetches `/api/posts`, rendering user avatars, timestamps, and like tallies.
3. **Engagement:** Clicking "Like" triggers an optimistic UI count increment and calls `PUT /api/posts/:id/like`. If the user has already liked the post, the server un-likes it.
4. **Social Graph Discovery:** Clicking on any author profile displays their custom bio, follower count, and a dynamic "Follow" / "Unfollow" button.

---

## 🚧 Future Improvements

- [ ] Image attachment support for posts via Cloudinary
- [ ] Real-time post updates via Socket.io
- [ ] User hashtag indexing and trending topics
- [ ] Direct private messaging between mutual followers

---

## 🤝 Contributing

```bash
# 1. Fork the repository
git checkout -b feature/image-uploads
git commit -m "feat(media): add Cloudinary upload handler"
git push origin feature/image-uploads
# Open a Pull Request
```

---

## 👨‍💻 Author

Developed for the CodeAlpha Full Stack Development Internship.

Developed by **Mumuksh Jain**

- **GitHub:** [@Mumuksh-Jain](https://github.com/Mumuksh-Jain)
- **Repository:** [https://github.com/Mumuksh-Jain/Task2Code-Alpha](https://github.com/Mumuksh-Jain/Task2Code-Alpha)

---

⭐ If you found this lightweight social platform useful, please star the repository!
