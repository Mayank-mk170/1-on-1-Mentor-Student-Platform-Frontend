# MentorHub – Frontend

The frontend application of **Mentor_Student Platform**, a real-time 1-on-1 mentorship platform built using React, TypeScript, and Vite.

## Overview

MentorHub provides an interactive interface for mentors and students to connect, collaborate, and communicate during mentorship sessions.

The frontend communicates with the Spring Boot backend through REST APIs and WebSockets.

## Features

### Authentication
- User registration and login.
- Mentor and student role selection.
- JWT-based authentication.
- Form validation.

### Dashboard and Sessions
- Mentor and student dashboards.
- Mentorship session management.
- Session invitations and scheduling.
- Join and start mentorship sessions.

### Collaborative Code Editor
- Monaco Editor integration.
- Real-time code synchronization.
- Collaborative coding between mentor and student.
- Code execution through the OnlineCompiler API.

### Real-Time Chat
- Live messaging using WebSockets and STOMP.
- Chat message history.
- Sender and receiver message layouts.

### Video Calling
- Real-time video communication using WebRTC.
- Camera controls.
- Microphone controls.
- End Meeting functionality.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend library |
| TypeScript | Type safety |
| Vite | Development and build tool |
| CSS | Styling |
| Monaco Editor | Collaborative code editor |
| Axios | HTTP requests |
| STOMP.js | WebSocket messaging |
| SockJS | WebSocket fallback |
| WebRTC | Real-time video communication |
| React Router | Frontend routing |

## Project Structure

```text
Frontend/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── hooks/
│   ├── context/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
│
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

*Note: The structure above is a general reference. Your actual folders may differ.*

## Prerequisites

Install the following:

- Node.js
- npm
- Git
- Visual Studio Code

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the Frontend directory:

```bash
cd Mentor_Student-Platform/Frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the Frontend root directory:

```env
VITE_API_BASE_URL=http://localhost:8080
```

For GitHub, `.env.example` should contain:

```env
VITE_API_BASE_URL=http://localhost:8080
```

For production, update the API URL to your deployed backend address.

### 4. Start Development Server

```bash
npm run dev
```

Frontend application:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Backend Integration

The frontend communicates with the Java Spring Boot backend.

Default local backend URL:

```text
http://localhost:8080
```

The application uses:

- REST APIs for authentication and session management.
- WebSockets with STOMP for real-time communication.
- WebRTC for video and audio communication.
- OnlineCompiler API integration for code execution through the backend.

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Spring Boot backend base URL |

**Security:** Never commit `.env` files or private credentials to GitHub. Only commit `.env.example`.

## Deployment

The frontend is intended for deployment using **Vercel**.

Deployment steps:

1. Push the frontend source code to GitHub.
2. Import the repository into Vercel.
3. Set the project root directory to `Frontend`.
4. Set the build command to `npm run build`.
5. Set the output directory to `dist`.
6. Configure `VITE_API_BASE_URL` with the production backend URL.
7. Deploy the application.

Ensure the backend allows the deployed frontend origin through CORS configuration and that production WebSocket connections use the correct URL.

## Author

**Mayank Kumar**

Java Full Stack Developer

## License

This project is available for learning and development purposes. Add an appropriate open-source license if you intend to distribute it under specific terms.
