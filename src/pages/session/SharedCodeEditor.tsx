import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";

import {
  ArrowLeft,
  CheckCircle,
  ChevronDown,
  Code2,
  FileCode,
  Folder,
  FolderOpen,
  LoaderCircle,
  Play,
  Save,
  Search,
  Terminal,
  Users,
  Video,
  X,
  XCircle,
  MessageSquare,
} from "lucide-react";

import api from "../../services/api";

import { websocketService } from "../../services/websocketService";
import type { CodeMessage } from "../../services/websocketService";

import { executeCode } from "../../services/codeExecutionService";
import type {
  ExecutionLanguage,
  CodeExecutionResponse,
} from "../../services/codeExecutionService";

import ChatPanel from "../../components/chat/ChatPanel";
import VideoCall from "../../components/video/VideoCall";

import "./SharedCodeEditor.css";

type Language = ExecutionLanguage;

const starterCode: Record<Language, string> = {
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Welcome to MentorHub!");
    }
}`,
  javascript: `function greet() {
    console.log("Welcome to MentorHub!");
}

greet();`,
  typescript: `function greet(): void {
    console.log("Welcome to MentorHub!");
}

greet();`,
  python: `def greet():
    print("Welcome to MentorHub!")

greet()`,
};

function SharedCodeEditor() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [language, setLanguage] = useState<Language>("java");
  const [code, setCode] = useState(starterCode.java);

  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState("");

  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] =
    useState<CodeExecutionResponse | null>(null);
  const [executionError, setExecutionError] = useState("");

  const [videoPanelOpen, setVideoPanelOpen] = useState(true);
  const [chatPanelOpen, setChatPanelOpen] = useState(true);

  // RIGHT PANEL RESIZE

  const [rightPanelWidth, setRightPanelWidth] = useState(340);
  const isResizing = useRef(false);

  // ==========================================
  // END MEETING
  // ==========================================

  const handleMeetingEnd = async (
    notifyRemote: () => void,
    stopLocal: () => void
  ) => {
    if (!sessionId) {
      console.error("Session ID is missing.");
      return;
    }

    const role =
      localStorage.getItem("userRole") ||
      sessionStorage.getItem("userRole");

    try {
      if (role?.toUpperCase() === "MENTOR") {
        // End the actual meeting on the backend.
        await api.post(`/api/sessions/${sessionId}/end`);

        // Notify the student and stop the local video call.
        notifyRemote();
        stopLocal();

        navigate("/mentor/dashboard", { replace: true });
        return;
      }

      if (role?.toUpperCase() === "STUDENT") {
        // Student leaves without ending the mentor's session.
        stopLocal();

        navigate("/student/dashboard", { replace: true });
        return;
      }

      console.error("Unable to identify the current user role.");
      alert("Unable to identify your account role.");
    } catch (error) {
      console.error("Unable to end meeting:", error);
      alert("Unable to end the meeting. Please try again.");
    }
  };

  const handleRemoteMeetingEnd = () => {
    navigate("/student/dashboard", { replace: true });
  };

  const handleResizeStart = (
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    isResizing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const handleResizeMove = (
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    if (!isResizing.current) return;

    const newWidth = window.innerWidth - event.clientX;

    const minWidth = 280;
    const maxWidth = Math.min(600, window.innerWidth * 0.55);

    setRightPanelWidth(
      Math.max(minWidth, Math.min(maxWidth, newWidth))
    );
  };

  const handleResizeEnd = (
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    isResizing.current = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // ==========================================
  // WEBSOCKET CONNECTION
  // ==========================================

  useEffect(() => {
    if (!sessionId) {
      setConnectionError("Session ID is missing.");
      return;
    }

    let active = true;

    let codeSubscription:
      | { unsubscribe: () => void }
      | undefined;

    setConnected(false);
    setConnectionError("");

    websocketService.connect(
      () => {
        if (!active) return;

        try {
          codeSubscription = websocketService.subscribe(
            sessionId,
            (message: CodeMessage) => {
              if (!active || message.sessionId !== sessionId) return;
              setCode(message.code);
            }
          );

          setConnected(true);
          setConnectionError("");
        } catch (error) {
          console.error("WebSocket subscription error:", error);
          setConnected(false);
          setConnectionError("Could not subscribe to this session.");
        }
      },
      (error) => {
        if (!active) return;

        console.error("WebSocket connection error:", error);
        setConnected(false);
        setConnectionError("WebSocket connection failed.");
      }
    );

    return () => {
      active = false;
      codeSubscription?.unsubscribe();

      // Keep the shared WebSocket alive.
      // ChatPanel and VideoCall use the same connection.
    };
  }, [sessionId]);

  // ==========================================
  // CODE CHANGES
  // ==========================================

  const handleCodeChange = (value: string | undefined) => {
    const updatedCode = value ?? "";
    setCode(updatedCode);

    if (connected && sessionId) {
      websocketService.publish({
        sessionId,
        code: updatedCode,
      });
    }
  };

  // ==========================================
  // LANGUAGE SELECTION
  // ==========================================

  const handleLanguageChange = (value: Language) => {
    setLanguage(value);
    setCode(starterCode[value]);
    setExecutionResult(null);
    setExecutionError("");
  };

  // ==========================================
  // RUN CODE
  // ==========================================

  const handleRunCode = async () => {
    if (!code.trim()) {
      setExecutionError("Please enter some code before running.");
      setExecutionResult(null);
      return;
    }

    try {
      setIsExecuting(true);
      setExecutionError("");
      setExecutionResult(null);

      const result = await executeCode({
        language,
        code,
        input: "",
      });

      setExecutionResult(result);
    } catch (error) {
      console.error("Code execution failed:", error);

      setExecutionError(
        error instanceof Error
          ? error.message
          : "Unable to execute code. Please try again."
      );
    } finally {
      setIsExecuting(false);
    }
  };

  // ==========================================
  // SAVE CODE
  // ==========================================

  const handleSave = () => {
    const extension =
      language === "javascript"
        ? "js"
        : language === "typescript"
          ? "ts"
          : language === "python"
            ? "py"
            : "java";

    const blob = new Blob([code], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Main.${extension}`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // ==========================================
  // FILE EXTENSION
  // ==========================================

  const fileExtension =
    language === "javascript"
      ? "js"
      : language === "typescript"
        ? "ts"
        : language === "python"
          ? "py"
          : "java";

  return (
    <div className="shared-editor-page ide-layout">

      {/* TOP BAR */}

      <header className="ide-topbar">
        <div className="ide-brand">
          <button
            className="ide-menu-button"
            onClick={() => window.history.back()}
            title="Go back"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="ide-brand-icon">
            <Code2 size={19} />
          </div>

          <strong>MentorHub</strong>

          <span className="ide-project-path">
            / Collaborative Workspace
          </span>
        </div>

        <div className="ide-top-actions">
          <span
            className={`ide-live-indicator ${
              connected ? "online" : "offline"
            }`}
          >
            <span />
            {connected ? "Connected" : "Disconnected"}
          </span>

          <button
            className="ide-top-button"
            onClick={() => setChatPanelOpen((previous) => !previous)}
          >
            <MessageSquare size={16} />
            Chat
          </button>

          <button
            className="ide-top-button ide-video-action"
            onClick={() => setVideoPanelOpen((previous) => !previous)}
          >
            <Video size={16} />
            Video
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}

      <div className="ide-body">

        {/* LEFT SIDEBAR */}

        <aside className="ide-sidebar">
          <div className="ide-sidebar-section">
            <div className="ide-sidebar-heading">
              <span>EXPLORER</span>
              <Search size={15} />
            </div>

            <div className="ide-project-name">
              <ChevronDown size={15} />
              <FolderOpen size={16} />
              <strong>MENTORHUB</strong>
            </div>

            <div className="ide-file-tree">
              <div className="ide-tree-folder">
                <ChevronDown size={14} />
                <Folder size={15} />
                <span>src</span>
              </div>

              <div className="ide-tree-folder ide-tree-indent">
                <ChevronDown size={14} />
                <Folder size={15} />
                <span>main</span>
              </div>

              <div className="ide-tree-file ide-tree-indent-more active">
                <FileCode size={15} />
                <span>Main.{fileExtension}</span>
              </div>
            </div>
          </div>

          {/* ACTIVE USERS */}

          <div className="ide-sidebar-section ide-users-section">
            <div className="ide-sidebar-heading">
              <span>ACTIVE USERS</span>
              <Users size={15} />
            </div>

            <div className="ide-user">
              <div className="ide-avatar mentor-avatar">M</div>

              <div className="ide-user-info">
                <strong>Mentor</strong>
                <span>Session participant</span>
              </div>

              <span
                className={`ide-user-status ${
                  connected ? "is-online" : ""
                }`}
              />
            </div>

            <div className="ide-user">
              <div className="ide-avatar student-avatar">S</div>

              <div className="ide-user-info">
                <strong>Student</strong>
                <span>Session participant</span>
              </div>

              <span
                className={`ide-user-status ${
                  connected ? "is-online" : ""
                }`}
              />
            </div>
          </div>

          <div className="ide-sidebar-footer">
            <span
              className={connected ? "footer-online" : "footer-offline"}
            />
            {connected ? "Session online" : "Session offline"}
          </div>
        </aside>

        {/* CENTRAL EDITOR */}

        <main className="ide-main">
          <div className="ide-tabs">
            <div className="ide-active-tab">
              <FileCode size={15} />
              Main.{fileExtension}
              <span className="ide-tab-close">×</span>
            </div>

            <div className="ide-editor-actions">
              <select
                value={language}
                onChange={(event) =>
                  handleLanguageChange(event.target.value as Language)
                }
                className="ide-language-select"
                aria-label="Select programming language"
              >
                <option value="java">Java</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
              </select>

              <button className="ide-save-button" onClick={handleSave}>
                <Save size={15} />
                Save
              </button>

              <button
                className="ide-run-button"
                onClick={handleRunCode}
                disabled={isExecuting}
              >
                {isExecuting ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Play size={15} />
                )}
                {isExecuting ? "Running" : "Run"}
              </button>
            </div>
          </div>

          {/* MONACO EDITOR */}

          <div className="ide-editor-content">
            <Editor
              height="100%"
              language={language}
              theme="vs-dark"
              value={code}
              onChange={handleCodeChange}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: "on",
                tabSize: 4,
                padding: { top: 20 },
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                lineNumbers: "on",
                renderLineHighlight: "all",
              }}
            />
          </div>

          {/* OUTPUT */}

          <section className="ide-output">
            <div className="ide-output-heading">
              <div>
                <Terminal size={15} />
                OUTPUT
              </div>
              <span>Console</span>
            </div>

            <div className="ide-output-body">
              {isExecuting && (
                <p>
                  <LoaderCircle size={15} className="animate-spin" />
                  Executing code...
                </p>
              )}

              {!isExecuting && executionError && (
                <p className="ide-error">{executionError}</p>
              )}

              {!isExecuting && executionResult && (
                <div>
                  <p
                    className={
                      executionResult.status?.toLowerCase() === "success"
                        ? "ide-success"
                        : "ide-error"
                    }
                  >
                    {executionResult.status?.toLowerCase() === "success" ? (
                      <CheckCircle size={15} />
                    ) : (
                      <XCircle size={15} />
                    )}
                    Execution Status:{" "}
                    {executionResult.status || "Completed"}
                  </p>

                  {executionResult.output && (
                    <pre>{executionResult.output}</pre>
                  )}

                  {executionResult.error && (
                    <pre className="ide-error">
                      {executionResult.error}
                    </pre>
                  )}

                  {executionResult.truncated && (
                    <p className="ide-warning">
                      Output was truncated by the execution service.
                    </p>
                  )}

                  <small>
                    Execution time: {executionResult.time ?? "N/A"} |
                    Memory: {executionResult.memory ?? "N/A"}
                  </small>
                </div>
              )}

              {!isExecuting && !executionError && !executionResult && (
                <p className="ide-muted">
                  {connectionError ||
                    (connected
                      ? "Connected to the collaborative session. Ready to execute."
                      : "Waiting for session connection...")}
                </p>
              )}
            </div>
          </section>
        </main>

        {/* RESIZABLE DIVIDER */}

        <div
          className="ide-resize-handle"
          onPointerDown={handleResizeStart}
          onPointerMove={handleResizeMove}
          onPointerUp={handleResizeEnd}
          onPointerCancel={handleResizeEnd}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and video panel"
          title="Drag left or right to resize"
        />

        {/* RIGHT-SIDE VIDEO AND CHAT */}

        <aside
          className="ide-right-panel"
          style={{
            width: `${rightPanelWidth}px`,
            minWidth: `${rightPanelWidth}px`,
            maxWidth: `${rightPanelWidth}px`,
          }}
        >
          {videoPanelOpen && (
            <section className="ide-video-window">
              <div className="ide-video-window-header">
                <div className="ide-panel-title">
                  <Video size={15} />
                  <strong>Video Session</strong>
                </div>

                <button
                  onClick={() => setVideoPanelOpen(false)}
                  aria-label="Hide video panel"
                  title="Hide video panel"
                >
                  <X size={16} />
                </button>
              </div>

              {sessionId && connected ? (
                <VideoCall
                  sessionId={sessionId}
                  onEndMeeting={handleMeetingEnd}
                  onRemoteEnd={handleRemoteMeetingEnd}
                />
              ) : (
                <p className="ide-video-notice">
                  Waiting for session connection...
                </p>
              )}
            </section>
          )}

          {chatPanelOpen && sessionId && (
            <section className="ide-chat-section">
              <ChatPanel
                sessionId={sessionId}
                connected={connected}
                onClose={() => setChatPanelOpen(false)}
              />
            </section>
          )}

          {!videoPanelOpen && !chatPanelOpen && (
            <div className="ide-panels-empty">
              <p>Video and chat are hidden.</p>
              <button
                onClick={() => {
                  setVideoPanelOpen(true);
                  setChatPanelOpen(true);
                }}
              >
                Show panels
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* STATUS BAR */}

      <footer className="ide-statusbar">
        <span>
          <Code2 size={13} />
          MentorHub
        </span>

        <span>
          {connected ? "● Connected" : "● Disconnected"}
        </span>

        <span>
          Session: {sessionId || "Missing"}
        </span>

        <span>{language.toUpperCase()}</span>
      </footer>
    </div>
  );
}

export default SharedCodeEditor;