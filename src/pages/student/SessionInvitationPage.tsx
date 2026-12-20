import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  UserRound,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import {
  getSessionInvitation,
  acceptSessionInvitation,
  type SessionInvitationDetailsResponse,
} from "../../services/sessionService";

import "./SessionInvitationPage.css";

function SessionInvitationPage() {
  const { token } = useParams<{ token: string }>();

  const navigate = useNavigate();
  const location = useLocation();

  const [invitation, setInvitation] =
    useState<SessionInvitationDetailsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const accessToken =
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("accessToken");

  const userRole =
    localStorage.getItem("userRole") ||
    sessionStorage.getItem("userRole");

  const isLoggedIn = Boolean(accessToken);

  // ==========================================
  // LOAD INVITATION DETAILS
  // ==========================================

  useEffect(() => {
    let active = true;

    const loadInvitation = async () => {
      if (!token) {
        setError("Invalid invitation link.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getSessionInvitation(token);

        if (active) {
          setInvitation(response);
        }
      } catch (err: any) {
        if (active) {
          const message =
            err.response?.data?.message ||
            "This invitation is invalid, expired, or no longer available.";

          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInvitation();

    return () => {
      active = false;
    };
  }, [token]);

  // ==========================================
  // ACCEPT INVITATION
  // ==========================================

  const handleAcceptInvitation = async () => {
    if (!token) {
      setError("Invalid invitation token.");
      return;
    }

    if (!isLoggedIn) {
      navigate("/login", {
        state: {
          from: location.pathname,
        },
      });
      return;
    }

    if (userRole !== "STUDENT") {
      setError(
        "Only a student account can accept this invitation."
      );
      return;
    }

    try {
      setAccepting(true);
      setError("");
      setSuccess("");

      const response = await acceptSessionInvitation({
        invitationToken: token,
      });

      setSuccess(response.message);

      setTimeout(() => {
        navigate("/student/dashboard", { replace: true });
      }, 1200);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        "Unable to accept this invitation. Please try again.";

      setError(message);
    } finally {
      setAccepting(false);
    }
  };

  // ==========================================
  // FORMAT DATE AND TIME
  // ==========================================

  const formatDate = (date: string | null | undefined): string => {
    if (!date) {
      return "Not scheduled";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not scheduled";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (date: string | null | undefined): string => {
    if (!date) {
      return "Not scheduled";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not scheduled";
    }

    return parsedDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="invitation-page">
        <div className="invitation-card invitation-loading">
          <Loader2 className="invitation-spinner" size={40} />
          <h2>Loading invitation...</h2>
          <p>Please wait while we retrieve your session details.</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error && !invitation) {
    return (
      <div className="invitation-page">
        <div className="invitation-card invitation-error">
          <AlertCircle size={48} />
          <h2>Invitation unavailable</h2>
          <p>{error}</p>

          <button
            className="invitation-secondary-button"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={18} />
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!invitation) {
    return null;
  }

  // ==========================================
  // MAIN INVITATION PAGE
  // ==========================================

  return (
    <div className="invitation-page">
      <div className="invitation-container">

        {/* Header */}

        <div className="invitation-brand">
          <div className="invitation-brand-icon">
            <BookOpen size={24} />
          </div>

          <span>MentorHub</span>
        </div>

        {/* Invitation Card */}

        <div className="invitation-card">

          <div className="invitation-top">
            <div className="invitation-icon">
              <CalendarDays size={30} />
            </div>

            <span className="invitation-status">
              Session Invitation
            </span>

            <h1>You're Invited!</h1>

            <p>
              A mentor has invited you to a private mentorship session.
              Review the details below.
            </p>
          </div>

          <div className="invitation-divider" />

          {/* Mentor Information */}

          <div className="invitation-mentor">
            <div className="invitation-avatar">
              <UserRound size={26} />
            </div>

            <div>
              <span className="invitation-label">
                Your Mentor
              </span>

              <h3>{invitation.mentorName}</h3>
            </div>
          </div>

          {/* Session Details */}

          <div className="invitation-details">

            <div className="invitation-detail-item">
              <BookOpen size={20} />

              <div>
                <span className="invitation-label">
                  Session Title
                </span>

                <h3>{invitation.title}</h3>
              </div>
            </div>

            <div className="invitation-detail-item">
              <CalendarDays size={20} />

              <div>
                <span className="invitation-label">
                  Session Date
                </span>

                <h3>{formatDate(invitation.startAt)}</h3>
              </div>
            </div>

            <div className="invitation-detail-item">
              <Clock size={20} />

              <div>
                <span className="invitation-label">
                  Session Time
                </span>

                <h3>
                  {formatTime(invitation.startAt)}
                  {" - "}
                  {formatTime(invitation.endAt)}
                </h3>
              </div>
            </div>

          </div>

          {/* Description */}

          {invitation.description && (
            <div className="invitation-description">
              <span className="invitation-label">
                About This Session
              </span>

              <p>{invitation.description}</p>
            </div>
          )}

          {/* Expiry */}

          <div className="invitation-expiry">
            <Clock size={17} />

            <span>
              Invitation expires:{" "}
              {formatDate(invitation.invitationExpiresAt)} at{" "}
              {formatTime(invitation.invitationExpiresAt)}
            </span>
          </div>

          {/* Error and Success Messages */}

          {error && (
            <div className="invitation-message invitation-message-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="invitation-message invitation-message-success">
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {/* Action Buttons */}

          <div className="invitation-actions">

            {!isLoggedIn ? (
              <>
                <button
                  className="invitation-primary-button"
                  onClick={handleAcceptInvitation}
                >
                  Login to Accept Invitation
                </button>

                <button
                  className="invitation-secondary-button"
                  onClick={() =>
                    navigate("/register", {
                      state: { from: location.pathname },
                    })
                  }
                >
                  Create Student Account
                </button>
              </>
            ) : userRole !== "STUDENT" ? (
              <div className="invitation-message invitation-message-error">
                <AlertCircle size={18} />
                <span>
                  Please log in with a student account to accept this invitation.
                </span>
              </div>
            ) : (
              <button
                className="invitation-primary-button"
                onClick={handleAcceptInvitation}
                disabled={accepting || Boolean(success)}
              >
                {accepting ? (
                  <>
                    <Loader2 className="invitation-spinner" size={19} />
                    Accepting Invitation...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 size={19} />
                    Invitation Accepted
                  </>
                ) : (
                  "Accept Invitation"
                )}
              </button>
            )}

          </div>

          <p className="invitation-footer">
            By accepting this invitation, you confirm your participation
            in the mentorship session.
          </p>

        </div>

        <p className="invitation-copyright">
          © {new Date().getFullYear()} MentorHub. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default SessionInvitationPage;
