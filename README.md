# BlogSphere — Full Stack Blog Platform with Comments

A complete blog platform built with **HTML, CSS, vanilla JavaScript** (frontend) and **Node.js, Express, MongoDB/Mongoose** (backend), using **JWT + bcrypt** authentication. Follows MVC architecture.

## Features
- User authentication: register, login, logout, protected routes
- Blog posts: create, view all, view single, edit own, delete own
- Comments: add, view, delete own
- User profile: username, post count, comment count, list of own posts
- RESTful APIs for auth, blogs, and comments
- 3 collections (User, Blog, Comment) with ObjectId relationships
- Responsive UI, toast notifications, loading spinner, form validation, centralized error handling

## Folder Structure
```
blog-platform/
├── backend/
│   ├── config/db.js                # MongoDB connection
│   ├── controllers/                # MVC controllers (business logic)
│   │   ├── authController.js
│   │   ├── blogController.js
│   │   └── commentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT protect
│   │   └── errorMiddleware.js       # 404 + centralized errors
│   ├── models/                      # Mongoose schemas (MVC models)
│   │   ├── User.js
│   │   ├── Blog.js                  # author -> User (ObjectId ref)
│   │   └── Comment.js               # blog -> Blog, author -> User
│   ├── routes/                      # Express routers
│   │   ├── authRoutes.js
│   │   ├── blogRoutes.js
│   │   └── commentRoutes.js
│   ├── .env
│   ├── seed.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── css/style.css
    ├── js/
    │   ├── api.js                   # shared: fetch, auth, navbar, toast, spinner
    │   ├── auth.js                  # login/register
    │   ├── home.js                  # blog list + search
    │   ├── blog.js                  # single blog + comments
    │   ├── create.js                # create/edit post
    │   └── profile.js               # profile + own posts
    ├── index.html                   # landing page
    ├── home.html                    # all blogs
    ├── blog.html                    # blog details + comments
    ├── login.html
    ├── register.html
    ├── create.html                  # create/edit
    └── profile.html
```

## Setup & Run

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running locally, or a MongoDB Atlas URI

### 2. Install
```bash
cd backend
npm install
```

### 3. Configure
Edit `backend/.env` if needed (MongoDB URI, JWT secret, PORT).

### 4. Seed sample data (optional)
```bash
npm run seed
```
Creates users **alice@blog.com / alice123** and **bob@blog.com / bob123** plus sample blogs and comments.

### 5. Start
```bash
npm start        # or npm run dev for auto-reload
```

### 6. Open
Visit **http://localhost:5001** (Express serves the frontend too).

## How It Connects
1. Frontend pages call REST APIs (`/api/...`) via `fetch` in `api.js`.
2. Routes map URLs to controllers.
3. Controllers use Mongoose models to read/write MongoDB.
4. JWT is stored in `localStorage` and sent as `Authorization: Bearer <token>`.
5. `protect` middleware verifies the token; controllers enforce ownership (authorization) on edit/delete.

## REST API
| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | /api/auth/register | Public | Register |
| POST | /api/auth/login | Public | Login |
| GET  | /api/auth/profile | Protected | Profile + counts |
| GET  | /api/blogs | Public | List/search blogs |
| GET  | /api/blogs/:id | Public | Single blog |
| GET  | /api/blogs/mine | Protected | My blogs |
| POST | /api/blogs | Protected | Create |
| PUT  | /api/blogs/:id | Owner | Edit own |
| DELETE | /api/blogs/:id | Owner | Delete own |
| GET  | /api/comments/blog/:blogId | Public | View comments |
| POST | /api/comments/blog/:blogId | Protected | Add comment |
| DELETE | /api/comments/:id | Owner | Delete own comment |

> Note: This app uses port **5001** so it won't clash with the e-commerce app on 5000.
