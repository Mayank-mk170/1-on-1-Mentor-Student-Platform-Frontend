
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  Users,
  MessageCircle,
  UserRound,
  Settings,
  LogOut,
  GraduationCap,
  Clock,
  ArrowRight,
  Video,
  BookOpen,
  LoaderCircle,
  AlertCircle,
  Check,
  X,
  Plus,
  Link as LinkIcon,
} from "lucide-react";

import {
  getMentorSessions,
  updateSessionStatus,
  startSession,
  joinSession,
  scheduleSession,
} from "../../services/sessionService";

import type {
  SessionResponse,
} from "../../services/sessionService";

import CreateSessionForm from "../mentor/CreateSessionForm";

import "./MentorDashboard.css";

function MentorDashboard() {
  const navigate = useNavigate();

  const mentorEmail =
    localStorage.getItem("userEmail") ||
    sessionStorage.getItem("userEmail") ||
    "mentor@example.com";

  const [sessions, setSessions] = useState<SessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedScheduleSession, setSelectedScheduleSession] =
    useState<SessionResponse | null>(null);
  const [scheduleStartAt, setScheduleStartAt] = useState("");
  const [scheduleEndAt, setScheduleEndAt] = useState("");

  // =====================================
  // FETCH MENTOR SESSIONS
  // =====================================

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMentorSessions(0, 10);

      setSessions(response.content || []);
    } catch (err) {
      console.error("Failed to fetch mentor sessions:", err);
      setError("Unable to load sessions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // =====================================
  // APPROVE OR REJECT SESSION REQUEST
  // =====================================

  const handleSessionStatus = async (
    sessionId: string,
    status: "CONFIRMED" | "REJECTED"
  ) => {
    try {
      setProcessingId(sessionId);
      setError("");

      await updateSessionStatus(sessionId, status);

      await fetchSessions();
    } catch (err) {
      console.error("Failed to update session:", err);
      setError("Unable to update the session request. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  // =====================================
  // SCHEDULE ACCEPTED INVITATION
  // =====================================

  const handleScheduleSession = async () => {
    if (!selectedScheduleSession) return;

    if (!scheduleStartAt || !scheduleEndAt) {
      setError("Please select both a start time and an end time.");
      return;
    }

    const start = new Date(scheduleStartAt);
    const end = new Date(scheduleEndAt);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      setError("The end time must be later than the start time.");
      return;
    }

    try {
      setProcessingId(selectedScheduleSession.id);
      setError("");

      await scheduleSession(
        selectedScheduleSession.id,
        start.toISOString(),
        end.toISOString()
      );

      setSelectedScheduleSession(null);
      setScheduleStartAt("");
      setScheduleEndAt("");
      await fetchSessions();
    } catch (err) {
      console.error("Failed to schedule session:", err);
      setError("Unable to schedule this session. Check availability and try again.");
    } finally {
      setProcessingId(null);
    }
  };

  // =====================================
  // START SESSION AND JOIN EDITOR
  // =====================================

  const handleStartSession = async (sessionId: string) => {
    try {
      setProcessingId(sessionId);
      setError("");

      await startSession(sessionId);

      const response = await joinSession(sessionId);

      navigate(`/session/${response.sessionId}/editor`);
    } catch (err) {
      console.error("Failed to start or join session:", err);

      await fetchSessions();

      setError(
        "Unable to start the session. Check the scheduled time and session status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // =====================================
  // JOIN ACTIVE SESSION
  // =====================================

  const handleJoinSession = async (sessionId: string) => {
    try {
      setProcessingId(sessionId);
      setError("");

      const response = await joinSession(sessionId);

      navigate(`/session/${response.sessionId}/editor`);
    } catch (err) {
      console.error("Failed to join session:", err);
      setError("Unable to join this session. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");

    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("userRole");
    sessionStorage.removeItem("userEmail");

    navigate("/", { replace: true });
  };

  // =====================================
  // DATE AND TIME FORMATTING
  // =====================================

  const formatDate = (date: string | null) => {
    if (!date) return "Not scheduled";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date: string | null) => {
    if (!date) return "--:--";
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =====================================
  // SESSION FILTERING
  // =====================================

  const pendingRequests = sessions.filter(
    (session) => session.status === "REQUESTED"
  );

  const invitedSessions = sessions.filter(
    (session) => session.status === "INVITED"
  );

  const completedSessions = sessions.filter(
    (session) => session.status === "COMPLETED"
  );

  const confirmedUnscheduledSessions = sessions.filter(
    (session) =>
      session.status === "CONFIRMED" &&
      (!session.startAt || !session.endAt)
  );

  const upcomingSessions = sessions.filter(
    (session) =>
      (session.status === "CONFIRMED" ||
        session.status === "IN_PROGRESS") &&
      session.startAt !== null &&
      session.endAt !== null &&
      new Date(session.endAt).getTime() >= Date.now()
  );

  const totalStudents = new Set(
    sessions
      .filter(
        (session) =>
          session.studentId !== null &&
          session.status !== "REJECTED" &&
          session.status !== "CANCELLED"
      )
      .map((session) => session.studentId)
  ).size;

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (
    <div className="mentor-dashboard">

      {/* SIDEBAR */}
      <aside className="mentor-sidebar">

        <div className="mentor-brand">
          <GraduationCap size={30} />
          <span>MentorHub</span>
        </div>

        <div className="mentor-sidebar-section">
          <p className="mentor-sidebar-label">WORKSPACE</p>

          <a className="mentor-nav-item active" href="#overview">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a className="mentor-nav-item" href="#students">
            <Users size={19} />
            My Students
          </a>

          <a className="mentor-nav-item" href="#sessions">
            <CalendarDays size={19} />
            My Sessions
          </a>

          <a className="mentor-nav-item" href="#messages">
            <MessageCircle size={19} />
            Messages
          </a>
        </div>

        <div className="mentor-sidebar-section">
          <p className="mentor-sidebar-label">ACCOUNT</p>

          <a className="mentor-nav-item" href="#profile">
            <UserRound size={19} />
            My Profile
          </a>

          <a className="mentor-nav-item" href="#settings">
            <Settings size={19} />
            Settings
          </a>
        </div>

        <div className="mentor-sidebar-bottom">
          <button
            className="mentor-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="mentor-main" id="overview">

        {/* HEADER */}
        <header className="mentor-header">
          <div>
            <h2>Dashboard</h2>
            <p>Manage your mentorship activities.</p>
          </div>

          <div className="mentor-header-user">
            <div className="mentor-avatar">M</div>

            <div>
              <strong>Mentor</strong>
              <p>{mentorEmail}</p>
            </div>
          </div>
        </header>

        <div className="mentor-content">

          {/* WELCOME BANNER */}
          <section className="mentor-welcome">
            <div>
              <span className="mentor-welcome-tag">
                MENTOR WORKSPACE
              </span>

              <h1>Welcome back, Mentor!</h1>

              <p>
                Share your knowledge, guide students, and
                make a difference in their careers.
              </p>
            </div>

            <div className="mentor-welcome-icon">
              <GraduationCap size={76} />
            </div>
          </section>

          {/* CREATE SESSION ACTION */}
          <section className="mentor-create-session-action">
            <div>
              <h3>Create a Mentorship Session</h3>
              <p>
                Schedule a private session and invite a student
                using a secure invitation link.
              </p>
            </div>

            <button
              type="button"
              className="mentor-create-session-button"
              onClick={() => setShowCreateForm((previous) => !previous)}
            >
              {showCreateForm ? <X size={19} /> : <Plus size={19} />}
              {showCreateForm ? "Close Form" : "Create Session"}
            </button>
          </section>

          {/* CREATE SESSION FORM */}
          {showCreateForm && (
            <section className="mentor-create-session-panel">
              <CreateSessionForm
                onSessionCreated={() => {
                  fetchSessions();
                }}
              />
            </section>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mentor-session-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>

              <button onClick={fetchSessions}>
                Retry
              </button>
            </div>
          )}

          {/* STATISTICS */}
          <section className="mentor-stats">

            <div className="mentor-stat-card">
              <div className="mentor-stat-icon green">
                <Users size={23} />
              </div>

              <p>Total Students</p>
              <h2>{totalStudents}</h2>
              <span>Students connected with you</span>
            </div>

            <div className="mentor-stat-card">
              <div className="mentor-stat-icon blue">
                <CalendarDays size={23} />
              </div>

              <p>Upcoming Sessions</p>
              <h2>{upcomingSessions.length}</h2>
              <span>Your scheduled sessions</span>
            </div>

            <div className="mentor-stat-card">
              <div className="mentor-stat-icon orange">
                <BookOpen size={23} />
              </div>

              <p>Completed Sessions</p>
              <h2>{completedSessions.length}</h2>
              <span>Sessions successfully completed</span>
            </div>

            <div className="mentor-stat-card">
              <div className="mentor-stat-icon purple">
                <Clock size={23} />
              </div>

              <p>Pending Requests</p>
              <h2>{pendingRequests.length}</h2>
              <span>Requests waiting for your response</span>
            </div>

          </section>

          {/* DASHBOARD GRID */}
          <section className="mentor-dashboard-grid">

            {/* UPCOMING SESSIONS */}
            <div className="mentor-panel" id="sessions">

              <div className="mentor-panel-header">
                <div>
                  <h3>Upcoming Sessions</h3>
                  <p>Your next mentorship meetings</p>
                </div>

                <button
                  type="button"
                  onClick={fetchSessions}
                  disabled={loading}
                  aria-label="Refresh sessions"
                >
                  <CalendarDays size={21} />
                </button>
              </div>

              {loading ? (
                <div className="mentor-empty-state">
                  <LoaderCircle size={30} />
                  <h4>Loading sessions...</h4>
                </div>
              ) : upcomingSessions.length === 0 ? (
                <div className="mentor-empty-state">
                  <div className="mentor-empty-icon">
                    <CalendarDays size={32} />
                  </div>

                  <h4>No upcoming sessions</h4>

                  <p>
                    Your scheduled mentorship sessions
                    will appear here.
                  </p>
                </div>
              ) : (
                <div className="mentor-session-list">

                  {upcomingSessions.map((session) => (
                    <article
                      className="mentor-session-card"
                      key={session.id}
                    >

                      <div className="mentor-session-info">
                        <h4>{session.title}</h4>

                        <p>
                          Student: {session.studentName || "Not assigned"}
                        </p>

                        <p>
                          <CalendarDays size={15} />
                          {formatDate(session.startAt)}
                        </p>

                        <p>
                          <Clock size={15} />
                          {formatTime(session.startAt)} -{" "}
                          {formatTime(session.endAt)}
                        </p>

                        <span
                          className={`mentor-session-status ${session.status.toLowerCase()}`}
                        >
                          {session.status.replace("_", " ")}
                        </span>
                      </div>

                      {session.status === "CONFIRMED" && (
                        <button
                          className="mentor-start-btn"
                          onClick={() => handleStartSession(session.id)}
                          disabled={processingId === session.id}
                        >
                          {processingId === session.id ? (
                            <LoaderCircle size={16} />
                          ) : (
                            <Video size={16} />
                          )}

                          Start Session
                        </button>
                      )}

                      {session.status === "IN_PROGRESS" && (
                        <button
                          className="mentor-start-btn"
                          onClick={() => handleJoinSession(session.id)}
                          disabled={processingId === session.id}
                        >
                          {processingId === session.id ? (
                            <LoaderCircle size={16} />
                          ) : (
                            <Video size={16} />
                          )}

                          Join Session
                        </button>
                      )}

                    </article>
                  ))}

                </div>
              )}

            </div>

            {/* QUICK ACTIONS */}
            <div className="mentor-panel">

              <div className="mentor-panel-header">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Manage your mentorship</p>
                </div>

                <ArrowRight size={21} />
              </div>

              <div className="mentor-quick-actions">

                <button
                  className="mentor-action-item"
                  onClick={() =>
                    document.getElementById("students")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                >
                  <Users size={20} />
                  <span>View My Students</span>
                  <ArrowRight size={17} />
                </button>

                <button
                  className="mentor-action-item"
                  onClick={() =>
                    document.getElementById("sessions")?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                >
                  <CalendarDays size={20} />
                  <span>Manage Sessions</span>
                  <ArrowRight size={17} />
                </button>

                <button
                  className="mentor-action-item"
                  onClick={() => {
                    setShowCreateForm(true);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <Video size={20} />
                  <span>Create a Session</span>
                  <ArrowRight size={17} />
                </button>

                <button
                  className="mentor-action-item"
                  onClick={fetchSessions}
                  disabled={loading}
                >
                  <UserRound size={20} />
                  <span>Refresh Dashboard</span>
                  <ArrowRight size={17} />
                </button>

              </div>
            </div>

          </section>

          {/* INVITATION SESSIONS */}
          <section className="mentor-panel mentor-requests-panel">

            <div className="mentor-panel-header">
              <div>
                <h3>Pending Invitations</h3>
                <p>Invitations waiting for students to accept</p>
              </div>

              <LinkIcon size={21} />
            </div>

            {loading ? (
              <div className="mentor-empty-state">
                <LoaderCircle size={30} />
                <h4>Loading invitations...</h4>
              </div>
            ) : invitedSessions.length === 0 ? (
              <div className="mentor-empty-state">
                <div className="mentor-empty-icon">
                  <LinkIcon size={32} />
                </div>

                <h4>No pending invitations</h4>

                <p>
                  Your newly created invitations will appear here.
                </p>
              </div>
            ) : (
              <div className="mentor-session-list">

                {invitedSessions.map((session) => (
                  <article
                    className="mentor-session-card"
                    key={session.id}
                  >
                    <div className="mentor-session-info">
                      <h4>{session.title}</h4>

                      <p>Student: Waiting for acceptance</p>

                      <p>Waiting for the student to accept before scheduling.</p>

                      {session.description && (
                        <p>{session.description}</p>
                      )}

                      <span className="mentor-session-status invited">
                        INVITATION SENT
                      </span>
                    </div>
                  </article>
                ))}

              </div>
            )}

          </section>

          {/* ACCEPTED INVITATIONS WAITING FOR SCHEDULING */}
          <section className="mentor-panel mentor-requests-panel">
            <div className="mentor-panel-header">
              <div>
                <h3>Ready to Schedule</h3>
                <p>Students who accepted your invitation</p>
              </div>
              <CalendarDays size={21} />
            </div>

            {loading ? (
              <div className="mentor-empty-state">
                <LoaderCircle size={30} />
                <h4>Loading accepted invitations...</h4>
              </div>
            ) : confirmedUnscheduledSessions.length === 0 ? (
              <div className="mentor-empty-state">
                <div className="mentor-empty-icon">
                  <CalendarDays size={32} />
                </div>
                <h4>No sessions waiting for scheduling</h4>
                <p>Accepted invitations that still need a date and time will appear here.</p>
              </div>
            ) : (
              <div className="mentor-session-list">
                {confirmedUnscheduledSessions.map((session) => (
                  <article className="mentor-session-card" key={session.id}>
                    <div className="mentor-session-info">
                      <h4>{session.title}</h4>
                      <p>Student: {session.studentName || "Assigned student"}</p>
                      {session.description && <p>{session.description}</p>}
                      <span className="mentor-session-status confirmed">
                        ACCEPTED — NOT SCHEDULED
                      </span>
                    </div>
                    <button
                      type="button"
                      className="mentor-approve-btn"
                      onClick={() => {
                        setSelectedScheduleSession(session);
                        setScheduleStartAt("");
                        setScheduleEndAt("");
                        setError("");
                      }}
                    >
                      <CalendarDays size={16} />
                      Schedule Session
                    </button>
                  </article>
                ))}
              </div>
            )}

            {selectedScheduleSession && (
              <div className="mentor-session-card" style={{ marginTop: "20px", display: "block" }}>
                <div className="mentor-session-info">
                  <h4>Schedule: {selectedScheduleSession.title}</h4>
                  <p>Select the session date, start time and end time.</p>
                </div>

                <div style={{ display: "grid", gap: "12px", maxWidth: "420px", marginTop: "16px" }}>
                  <label style={{ display: "grid", gap: "6px" }}>
                    <span>Start date and time</span>
                    <input
                      type="datetime-local"
                      value={scheduleStartAt}
                      onChange={(event) => setScheduleStartAt(event.target.value)}
                      required
                    />
                  </label>

                  <label style={{ display: "grid", gap: "6px" }}>
                    <span>End date and time</span>
                    <input
                      type="datetime-local"
                      value={scheduleEndAt}
                      onChange={(event) => setScheduleEndAt(event.target.value)}
                      min={scheduleStartAt || undefined}
                      required
                    />
                  </label>
                </div>

                <div className="mentor-request-actions" style={{ marginTop: "16px" }}>
                  <button
                    type="button"
                    className="mentor-approve-btn"
                    onClick={handleScheduleSession}
                    disabled={processingId === selectedScheduleSession.id}
                  >
                    {processingId === selectedScheduleSession.id ? (
                      <LoaderCircle size={16} />
                    ) : (
                      <Check size={16} />
                    )}
                    Confirm Schedule
                  </button>
                  <button
                    type="button"
                    className="mentor-reject-btn"
                    onClick={() => {
                      setSelectedScheduleSession(null);
                      setScheduleStartAt("");
                      setScheduleEndAt("");
                    }}
                    disabled={processingId === selectedScheduleSession.id}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* STUDENT REQUESTS */}
          <section
            className="mentor-panel mentor-requests-panel"
            id="students"
          >

            <div className="mentor-panel-header">
              <div>
                <h3>Student Requests</h3>
                <p>Review incoming mentorship requests</p>
              </div>

              <Users size={21} />
            </div>

            {loading ? (
              <div className="mentor-empty-state">
                <LoaderCircle size={30} />
                <h4>Loading requests...</h4>
              </div>
            ) : pendingRequests.length === 0 ? (
              <div className="mentor-empty-state">
                <div className="mentor-empty-icon">
                  <MessageCircle size={32} />
                </div>

                <h4>No student requests yet</h4>

                <p>
                  New mentorship requests from students
                  will appear here.
                </p>
              </div>
            ) : (
              <div className="mentor-session-list">

                {pendingRequests.map((session) => (
                  <article
                    className="mentor-session-card"
                    key={session.id}
                  >

                    <div className="mentor-session-info">
                      <h4>{session.title}</h4>

                      <p>
                        Student: {session.studentName || "Unknown"}
                      </p>

                      <p>
                        <CalendarDays size={15} />
                        {formatDate(session.startAt)}
                      </p>

                      <p>
                        <Clock size={15} />
                        {formatTime(session.startAt)} -{" "}
                        {formatTime(session.endAt)}
                      </p>

                      {session.description && (
                        <p>{session.description}</p>
                      )}

                      <span className="mentor-session-status requested">
                        REQUESTED
                      </span>
                    </div>

                    <div className="mentor-request-actions">

                      <button
                        className="mentor-approve-btn"
                        onClick={() =>
                          handleSessionStatus(session.id, "CONFIRMED")
                        }
                        disabled={processingId === session.id}
                      >
                        {processingId === session.id ? (
                          <LoaderCircle size={16} />
                        ) : (
                          <Check size={16} />
                        )}

                        Approve
                      </button>

                      <button
                        className="mentor-reject-btn"
                        onClick={() =>
                          handleSessionStatus(session.id, "REJECTED")
                        }
                        disabled={processingId === session.id}
                      >
                        <X size={16} />
                        Reject
                      </button>

                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>

        </div>
      </main>
    </div>
  );
}

export default MentorDashboard;
