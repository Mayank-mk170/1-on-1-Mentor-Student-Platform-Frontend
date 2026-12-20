
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./StudentDashboard.css";

import {
  LayoutDashboard,
  Search,
  CalendarDays,
  MessageCircle,
  UserRound,
  Settings,
  LogOut,
  GraduationCap,
  Clock,
  ArrowRight,
  Video,
  Code2,
  Star,
  LoaderCircle,
  AlertCircle,
  Check,
  X,
} from "lucide-react";

import {
  getStudentSessions,
  joinSession,
  acceptSessionInvitationById,
  declineSessionInvitation,
} from "../../services/sessionService";

import type {
  SessionResponse,
} from "../../services/sessionService";

function StudentDashboard() {
  const navigate = useNavigate();

  const userEmail =
    localStorage.getItem("userEmail") ||
    sessionStorage.getItem("userEmail") ||
    "student@example.com";

  // =====================================
  // STATE
  // =====================================

  const [sessions, setSessions] = useState<SessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joiningSessionId, setJoiningSessionId] = useState<string | null>(null);
  const [processingInvitationId, setProcessingInvitationId] =
    useState<string | null>(null);

  // =====================================
  // FETCH STUDENT SESSIONS
  // =====================================

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStudentSessions(0, 10);

      setSessions(response.content || []);
    } catch (err) {
      console.error("Failed to fetch student sessions:", err);
      setError("Unable to load your sessions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // =====================================
  // ACCEPT INVITATION
  // =====================================

  const handleAcceptInvitation = async (sessionId: string) => {
    try {
      setProcessingInvitationId(sessionId);
      setError("");

      await acceptSessionInvitationById(sessionId);

      await fetchSessions();
    } catch (err) {
      console.error("Failed to accept invitation:", err);
      setError("Unable to accept this invitation. Please try again.");
    } finally {
      setProcessingInvitationId(null);
    }
  };

  // =====================================
  // DECLINE INVITATION
  // =====================================

  const handleDeclineInvitation = async (sessionId: string) => {
    try {
      setProcessingInvitationId(sessionId);
      setError("");

      await declineSessionInvitation(sessionId);

      await fetchSessions();
    } catch (err) {
      console.error("Failed to decline invitation:", err);
      setError("Unable to decline this invitation. Please try again.");
    } finally {
      setProcessingInvitationId(null);
    }
  };

  // =====================================
  // JOIN SESSION
  // =====================================

  const handleJoinSession = async (sessionId: string) => {
    try {
      setJoiningSessionId(sessionId);
      setError("");

      const response = await joinSession(sessionId);

      navigate(`/session/${response.sessionId}/editor`);
    } catch (err) {
      console.error("Failed to join session:", err);

      setError(
        "Unable to join this session. Please check its status and try again."
      );
    } finally {
      setJoiningSessionId(null);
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
    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =====================================
  // SESSION STATUS
  // =====================================

  const canJoinSession = (status: string) => {
    return status === "CONFIRMED" || status === "IN_PROGRESS";
  };

  // =====================================
  // SESSION FILTERING
  // =====================================

  const pendingInvitations = sessions.filter(
    (session) => session.status === "INVITED"
  );

  const upcomingSessions = sessions.filter(
    (session) =>
      (session.status === "CONFIRMED" ||
        session.status === "IN_PROGRESS") &&
      session.endAt !== null &&
      new Date(session.endAt).getTime() >= Date.now()
  );

  const completedSessions = sessions.filter(
    (session) => session.status === "COMPLETED"
  );

  const connectedMentors = new Set(
    sessions
      .filter(
        (session) =>
          session.status === "CONFIRMED" ||
          session.status === "IN_PROGRESS" ||
          session.status === "COMPLETED"
      )
      .map((session) => session.mentorId)
  ).size;

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (
    <div className="student-dashboard">

      {/* SIDEBAR */}
      <aside className="student-sidebar">

        <div className="dashboard-brand">
          <GraduationCap size={30} />
          <span>MentorHub</span>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">MENU</p>

          <a href="#overview" className="sidebar-link active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="#mentors" className="sidebar-link">
            <Search size={19} />
            Find Mentors
          </a>

          <a href="#sessions" className="sidebar-link">
            <CalendarDays size={19} />
            My Sessions
          </a>

          <a href="#messages" className="sidebar-link">
            <MessageCircle size={19} />
            Messages
          </a>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">ACCOUNT</p>

          <a href="#profile" className="sidebar-link">
            <UserRound size={19} />
            My Profile
          </a>

          <a href="#settings" className="sidebar-link">
            <Settings size={19} />
            Settings
          </a>
        </div>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="student-main" id="overview">

        {/* HEADER */}
        <header className="student-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>Manage your mentorship journey.</p>
          </div>

          <div className="student-user">
            <div className="student-avatar">
              <UserRound size={22} />
            </div>

            <div>
              <strong>Student</strong>
              <span>{userEmail}</span>
            </div>
          </div>
        </header>

        {/* WELCOME */}
        <section className="student-welcome">
          <div>
            <span>YOUR LEARNING JOURNEY</span>

            <h2>Welcome back, Student!</h2>

            <p>
              Keep learning, connect with mentors, and
              achieve your goals.
            </p>

            <a href="#mentors" className="dashboard-primary-btn">
              Find a Mentor
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="welcome-icon">
            <GraduationCap size={90} />
          </div>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="student-session-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={fetchSessions}
              disabled={loading}
            >
              Retry
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="student-stats">

          <article className="student-stat-card">
            <div className="stat-icon purple">
              <CalendarDays size={23} />
            </div>

            <div>
              <span>Total Sessions</span>
              <h3>{sessions.length}</h3>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="stat-icon green">
              <Clock size={23} />
            </div>

            <div>
              <span>Upcoming Sessions</span>
              <h3>{upcomingSessions.length}</h3>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="stat-icon orange">
              <UserRound size={23} />
            </div>

            <div>
              <span>Connected Mentors</span>
              <h3>{connectedMentors}</h3>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="stat-icon blue">
              <Star size={23} />
            </div>

            <div>
              <span>Completed Sessions</span>
              <h3>{completedSessions.length}</h3>
            </div>
          </article>

        </section>

        {/* CONTENT GRID */}
        <div className="student-content-grid">

          {/* PENDING INVITATIONS */}
          <section className="student-panel" id="invitations">

            <div className="panel-heading">
              <div>
                <h3>Pending Invitations</h3>
                <p>Mentors who have invited you to a session.</p>
              </div>

              <button
                type="button"
                onClick={fetchSessions}
                disabled={loading}
              >
                Refresh <ArrowRight size={15} />
              </button>
            </div>

            {loading ? (
              <div className="student-empty-state">
                <LoaderCircle size={30} />
                <h4>Loading invitations...</h4>
              </div>
            ) : pendingInvitations.length === 0 ? (
              <div className="student-empty-state">
                <div>
                  <CalendarDays size={35} />
                </div>

                <h4>No pending invitations</h4>

                <p>
                  When a mentor invites you to a session,
                  the invitation will appear here.
                </p>
              </div>
            ) : (
              <div className="student-session-list">

                {pendingInvitations.map((session) => (
                  <article
                    className="student-session-card"
                    key={session.id}
                  >

                    <div className="student-session-info">
                      <h4>{session.title}</h4>

                      <p>
                        Mentor: {session.mentorName}
                      </p>

                      {session.description && (
                        <p>{session.description}</p>
                      )}

                      <p>
                        <CalendarDays size={15} />
                        {session.startAt
                          ? formatDate(session.startAt)
                          : "Scheduling will be arranged later"}
                      </p>

                      <span className="session-status invited">
                        INVITED
                      </span>
                    </div>

                    <div
                      className="invitation-actions"
                      style={{
                        display: "flex",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className="session-join-btn"
                        onClick={() =>
                          handleAcceptInvitation(session.id)
                        }
                        disabled={processingInvitationId !== null}
                      >
                        {processingInvitationId === session.id ? (
                          <>
                            <LoaderCircle size={16} />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Check size={16} />
                            Accept
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="session-waiting"
                        onClick={() =>
                          handleDeclineInvitation(session.id)
                        }
                        disabled={processingInvitationId !== null}
                      >
                        {processingInvitationId === session.id ? (
                          <LoaderCircle size={16} />
                        ) : (
                          <>
                            <X size={16} />
                            Decline
                          </>
                        )}
                      </button>
                    </div>

                  </article>
                ))}

              </div>
            )}

          </section>

          {/* UPCOMING SESSIONS */}
          <section className="student-panel" id="sessions">

            <div className="panel-heading">
              <div>
                <h3>Upcoming Sessions</h3>
                <p>Your scheduled mentorship sessions.</p>
              </div>

              <button
                type="button"
                onClick={fetchSessions}
                disabled={loading}
              >
                Refresh <ArrowRight size={15} />
              </button>
            </div>

            {loading ? (
              <div className="student-empty-state">
                <LoaderCircle size={30} />
                <h4>Loading sessions...</h4>
              </div>
            ) : upcomingSessions.length === 0 ? (
              <div className="student-empty-state">
                <div>
                  <CalendarDays size={35} />
                </div>

                <h4>No upcoming sessions</h4>

                <p>
                  You don't have any scheduled confirmed or active
                  sessions right now.
                </p>

                <a href="#mentors">
                  Find a Mentor
                </a>
              </div>
            ) : (
              <div className="student-session-list">

                {upcomingSessions.map((session) => (
                  <article
                    className="student-session-card"
                    key={session.id}
                  >

                    <div className="student-session-info">
                      <h4>{session.title}</h4>

                      <p>
                        Mentor: {session.mentorName}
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
                        className={`session-status ${session.status.toLowerCase()}`}
                      >
                        {session.status.replace("_", " ")}
                      </span>
                    </div>

                    {canJoinSession(session.status) ? (
                      <button
                        className="session-join-btn"
                        onClick={() => handleJoinSession(session.id)}
                        disabled={joiningSessionId === session.id}
                      >
                        {joiningSessionId === session.id ? (
                          <>
                            <LoaderCircle size={16} />
                            Joining...
                          </>
                        ) : (
                          <>
                            <Video size={16} />
                            Join Session
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="session-waiting">
                        Waiting for mentor
                      </span>
                    )}

                  </article>
                ))}

              </div>
            )}

          </section>

          {/* QUICK ACTIONS */}
          <section className="student-panel">

            <div className="panel-heading">
              <div>
                <h3>Quick Actions</h3>
                <p>Continue your learning journey.</p>
              </div>
            </div>

            <div className="student-quick-actions">

              <a href="#mentors" className="quick-action">
                <div className="quick-action-icon">
                  <Search size={21} />
                </div>

                <div>
                  <strong>Explore Mentors</strong>
                  <span>Find the right mentor</span>
                </div>

                <ArrowRight size={17} />
              </a>

              <a href="#sessions" className="quick-action">
                <div className="quick-action-icon">
                  <Video size={21} />
                </div>

                <div>
                  <strong>My Sessions</strong>
                  <span>Manage your sessions</span>
                </div>

                <ArrowRight size={17} />
              </a>

              <a href="#messages" className="quick-action">
                <div className="quick-action-icon">
                  <MessageCircle size={21} />
                </div>

                <div>
                  <strong>Messages</strong>
                  <span>Connect with mentors</span>
                </div>

                <ArrowRight size={17} />
              </a>

              <a href="#sessions" className="quick-action">
                <div className="quick-action-icon">
                  <Code2 size={21} />
                </div>

                <div>
                  <strong>Code Collaboration</strong>
                  <span>Collaborate during sessions</span>
                </div>

                <ArrowRight size={17} />
              </a>

            </div>
          </section>

        </div>

        {/* RECOMMENDED MENTORS */}
        <section
          className="student-panel recommended-panel"
          id="mentors"
        >

          <div className="panel-heading">
            <div>
              <h3>Recommended Mentors</h3>
              <p>Discover professionals who can guide you.</p>
            </div>

            <a href="#mentors">
              Explore <ArrowRight size={15} />
            </a>
          </div>

          <div className="student-empty-state">
            <div>
              <GraduationCap size={35} />
            </div>

            <h4>Discover your next mentor</h4>

            <p>
              Mentor recommendations will appear here when
              mentor discovery is connected to the backend.
            </p>
          </div>

        </section>

      </main>
    </div>
  );
}

export default StudentDashboard;
