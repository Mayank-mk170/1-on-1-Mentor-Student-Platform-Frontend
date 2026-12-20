
import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import StudentDashboard from "./pages/student/StudentDashboard";
import MentorDashboard from "./pages/mentor/MentorDashboard";

import SharedCodeEditor from "./pages/session/SharedCodeEditor";
import SessionInvitationPage from "./pages/student/SessionInvitationPage";

function ProtectedRoute({
  allowedRoles,
}: {
  allowedRoles: string[];
}) {
  const token =
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("accessToken");

  const role =
    localStorage.getItem("userRole") ||
    sessionStorage.getItem("userRole");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!role || !allowedRoles.includes(role)) {
    if (role === "STUDENT") {
      return <Navigate to="/student/dashboard" replace />;
    }

    if (role === "MENTOR") {
      return <Navigate to="/mentor/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function NotFound() {
  return (
    <div className="container">
      <h1>404 - Page Not Found</h1>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/invite/:token"
          element={<SessionInvitationPage />}
        />

        <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
          <Route
            path="/student/dashboard"
            element={<StudentDashboard />}
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["MENTOR"]} />}>
          <Route
            path="/mentor/dashboard"
            element={<MentorDashboard />}
          />
        </Route>

        {/* Both mentor and student can access the editor */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["STUDENT", "MENTOR"]} />
          }
        >
          <Route
            path="/session/:sessionId/editor"
            element={<SharedCodeEditor />}
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
