# Google Drive Clone

A full-stack file management application inspired by Google Drive. Users can upload, download, view, rename, and delete files, as well as create and manage directories with nested folder support.

## 🚀 Project Overview

Google Drive Clone is a full-stack web application built to understand and implement file management functionality using React.js and Node.js.

The project focuses on backend development, REST API integration, file handling, directory management, and CRUD operations.

## ✨ Features

### File Management
- Upload files with upload progress tracking.
- View and download uploaded files.
- Rename files.
- Delete files.
- Store uploaded files on the server.

### Directory Management
- Create new directories.
- Navigate between directories.
- Support nested directories.
- Rename directories.
- Delete directories.
- Maintain relationships between parent and child directories.

## 🛠️ Tech Stack

**Frontend**
- React.js
- React Router DOM
- HTML5
- CSS3
- JavaScript (ES6+)
- Vite

**Backend**
- Node.js
- Express.js
- REST APIs
- File System (`fs` and `fs/promises`)
- JSON-based data storage
- Multer / Native file streams (depending on implementation)

## 📁 Project Structure

```text
google-drive-clone/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── DirectoryView.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── routes/
│   │   ├── directoryRoutes.js
│   │   └── fileRoutes.js
│   ├── storage/
│   ├── app.js
│   ├── directoriesDB.json
│   ├── filesDB.json
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kamalpratapsingh07/google-drive-clone.git
```

### 2. Navigate to the project

```bash
cd google-drive-clone
```

### 3. Setup Frontend

```bash
cd client
npm install
npm run dev
```

Frontend development server:

```text
http://localhost:5173
```

### 4. Setup Backend

Open another terminal:

```bash
cd server
npm install
node app.js
```

Backend server:

```text
http://localhost:4000
```

## 🔗 API Endpoints

### Directory Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/directory/:id?` | Get directory contents |
| POST | `/directory/:parentDirId?` | Create a directory |
| PATCH | `/directory/:id` | Rename a directory |
| DELETE | `/directory/:id` | Delete a directory |

### File Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/file/:parentDirId?` | Upload a file |
| GET | `/file/:id` | View a file |
| GET | `/file/:id?action=download` | Download a file |
| PATCH | `/file/:id` | Rename a file |
| DELETE | `/file/:id` | Delete a file |

## 📚 Learning Objectives

Through this project, I am gaining practical experience with:

- Building RESTful APIs using Express.js.
- Implementing CRUD operations.
- Handling file uploads and downloads.
- Working with Node.js File System modules.
- Managing nested directory structures.
- Connecting React frontend with an Express backend.
- Handling HTTP requests and responses.
- Managing application state with React Hooks.

## 🔮 Future Improvements

- User registration and login.
- User authentication and authorization.
- Secure file access.
- Database integration with MongoDB.
- Improved user interface and responsive design.

## 👨‍💻 Author

**Kamalpratapsingh**

Aspiring MERN Stack Developer

- GitHub: [@kamalpratapsingh07](https://github.com/kamalpratapsingh07)

---

⭐ If you find this project interesting, feel free to explore the repository!
