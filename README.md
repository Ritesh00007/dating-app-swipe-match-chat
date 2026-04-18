# 💘 Dating App — Swipe, Match & Chat

A beginner-friendly dating web application with profile creation, swipe-style matching, and real-time chat between matched users.

---

## ✨ Features

- **👤 User Profiles** — Create a profile with your name, age, bio, and profile photo upload
- **💨 Swipe System** — Like or pass on other user profiles with a clean card-based swipe UI
- **🔥 Match Detection** — Automatically detects mutual likes and creates a match
- **💬 Chat Messaging** — Send and receive messages with your matched users
- **🗂️ Matches Page** — View all your current matches in one place
- **🏠 Home Feed** — Browse through user cards in a modern, intuitive layout
- **🎨 Clean Modern UI** — Card-based design that's simple and easy to navigate
- **🗄️ Persistent Storage** — All data stored reliably with SQLite

---

## 🛠️ Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React, TypeScript, CSS Modules      |
| Backend     | Node.js, Express                    |
| Database    | SQLite (via `better-sqlite3`)       |
| File Upload | Multer (profile photo handling)     |
| HTTP Client | Axios                               |
| Routing     | React Router DOM                    |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- [Git](https://git-scm.com/)

---

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/dating-app-swipe-match-chat.git
   cd dating-app-swipe-match-chat
   ```

2. **Install backend dependencies**

   ```bash
   cd backend && npm install
   ```

3. **Install frontend dependencies**

   ```bash
   cd ../frontend && npm install
   ```

---

### Running Locally

1. **Start the backend server**

   ```bash
   cd backend && npm run dev
   ```

   The API will be available at `http://localhost:5000`

2. **Start the frontend** (in a new terminal)

   ```bash
   cd frontend && npm start
   ```

   The app will open at `http://localhost:3000`

> ⚠️ Make sure the backend is running **before** you start the frontend.

---

## 🌐 Environment Variables

Create a `.env` file in the `/backend` directory and configure the following variables:

| Variable        | Default          | Description                                      |
|-----------------|------------------|--------------------------------------------------|
| `PORT`          | `5000`           | Port the Express server listens on               |
| `DB_PATH`       | `./database.db`  | Path to the SQLite database file                 |
| `UPLOAD_DIR`    | `./uploads`      | Directory where profile photos are stored        |
| `JWT_SECRET`    | *(required)*     | Secret key used to sign and verify JWT tokens    |
| `CORS_ORIGIN`   | `http://localhost:3000` | Allowed origin for CORS requests          |

**Example `.env` file:**

```env
PORT=5000
DB_PATH=./database.db
UPLOAD_DIR=./uploads
JWT_SECRET=your_super_secret_key_here
CORS_ORIGIN=http://localhost:3000
```

---

## 📁 Project Structure

```
dating-app-swipe-match-chat/
├── backend/
│   ├── src/
│   │   ├── routes/        # Express route handlers (users, matches, chat)
│   │   ├── controllers/   # Business logic
│   │   ├── middleware/     # Auth, upload, error handling
│   │   └── db/            # SQLite database setup & queries
│   ├── uploads/           # Stored profile photos
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components (Card, ChatBox, etc.)
│   │   ├── pages/         # Home, Matches, Chat pages
│   │   ├── api/           # Axios API calls
│   │   └── types/         # TypeScript interfaces
│   └── package.json
└── README.md
```

---

## 🤝 Contributing

Contributions are welcome! If you'd like to improve this project:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature-name`)
3. Commit your changes (`git commit -m 'Add some feature'`)
4. Push to the branch (`git push origin feature/your-feature-name`)
5. Open a Pull Request

Please make sure your code follows the existing style and includes relevant comments for beginner readability.

---

## 📄 License

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

This project is licensed under the **MIT License** — feel free to use, modify, and distribute it as you wish.