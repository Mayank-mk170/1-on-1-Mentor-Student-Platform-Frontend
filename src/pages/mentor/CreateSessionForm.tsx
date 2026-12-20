
import { useState } from "react";
import {
  createMentorSession,
  type SessionInvitationResponse,
} from "../../services/sessionService";

interface CreateSessionFormProps {
  onSessionCreated?: () => void;
}

const CreateSessionForm = ({
  onSessionCreated,
}: CreateSessionFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [studentEmail, setStudentEmail] = useState("");

  const [invitation, setInvitation] =
    useState<SessionInvitationResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setInvitation(null);
    setCopied(false);

    if (!title.trim()) {
      setError("Please enter a session title.");
      return;
    }

    if (!studentEmail.trim()) {
      setError("Please enter the student's email.");
      return;
    }

    setLoading(true);

    try {
      const response = await createMentorSession({
        title: title.trim(),
        description: description.trim(),
        studentEmail: studentEmail.trim(),
      });

      setInvitation(response);

      setTitle("");
      setDescription("");
      setStudentEmail("");

      onSessionCreated?.();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to create the invitation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = async () => {
    if (!invitation) return;

    try {
      await navigator.clipboard.writeText(
        invitation.invitationLink
      );

      setCopied(true);
    } catch {
      setError("Unable to copy the invitation link.");
    }
  };

  return (
    <div className="create-session-form">

      <div className="create-session-header">
        <h2>Create Mentorship Invitation</h2>
        <p>
          Create a private mentorship invitation for a registered
          student.
        </p>
      </div>

      <form onSubmit={handleSubmit}>

        <div className="form-group">
          <label htmlFor="student-email">
            Student Email
          </label>

          <input
            id="student-email"
            type="email"
            placeholder="student@example.com"
            value={studentEmail}
            onChange={(event) =>
              setStudentEmail(event.target.value)
            }
            maxLength={254}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="session-title">
            Session Title
          </label>

          <input
            id="session-title"
            type="text"
            placeholder="Example: Java Spring Boot Mentorship"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={150}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="session-description">
            Description
          </label>

          <textarea
            id="session-description"
            placeholder="Describe what you will teach..."
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            maxLength={2000}
            rows={4}
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="create-session-button"
        >
          {loading ? "Creating..." : "Send Invitation"}
        </button>

      </form>

      {invitation && (
        <div className="invitation-result">

          <h3>Invitation Created Successfully!</h3>

          <p>
            The invitation has been assigned to{" "}
            <strong>{studentEmail || "the selected student"}</strong>.
          </p>

          <p>Share this secure invitation link if needed.</p>

          <div className="invitation-link">
            <input
              type="text"
              value={invitation.invitationLink}
              readOnly
            />

            <button
              type="button"
              onClick={handleCopyLink}
            >
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>

          <p>
            <strong>Expires:</strong>{" "}
            {new Date(
              invitation.invitationExpiresAt
            ).toLocaleString()}
          </p>

          <p>
            <strong>Session ID:</strong>{" "}
            {invitation.sessionId}
          </p>

        </div>
      )}

    </div>
  );
};

export default CreateSessionForm;
