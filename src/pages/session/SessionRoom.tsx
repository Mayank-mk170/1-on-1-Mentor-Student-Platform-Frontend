
import { useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  MessageCircle,
  Code2,
  Users,
  Send,
  Copy,
} from "lucide-react";
import "./SessionRoom.css";

function SessionRoom() {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("java");

  const [code, setCode] = useState(
    `public class Main {
    public static void main(String[] args) {
        System.out.println("Welcome to MentorHub!");
    }
}`
  );

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      alert("Code copied successfully!");
    } catch {
      alert("Unable to copy code.");
    }
  };

  return (
    <div className="session-room">
      <header className="session-header">
        <div>
          <h2>MentorHub</h2>
          <span>Live Mentorship Session</span>
        </div>

        <div className="session-status">
          <span className="status-dot" />
          Session Active
        </div>
      </header>

      <main className="session-main">
        <section className="editor-panel">
          <div className="panel-header">
            <div>
              <Code2 size={18} />
              <span>Collaborative Code Editor</span>
            </div>

            <div className="editor-toolbar">
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label="Select programming language"
              >
                <option value="java">Java</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="python">Python</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
                <option value="json">JSON</option>
              </select>

              <button
                className="copy-button"
                onClick={handleCopyCode}
                type="button"
              >
                <Copy size={16} />
                Copy Code
              </button>
            </div>
          </div>

          <div className="monaco-editor-container">
            <Editor
              height="100%"
              language={language}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value ?? "")}
              options={{
                fontSize: 14,
                minimap: { enabled: true },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: "on",
                tabSize: 4,
                padding: { top: 16 },
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
              }}
            />
          </div>
        </section>

        <aside className="session-sidebar">
          <section className="video-panel">
            <div className="panel-header">
              <Video size={18} />
              <span>Video Call</span>
            </div>

            <div className="video-placeholder">
              <Users size={42} />
              <p>Video call will appear here</p>
            </div>

            <div className="video-controls">
              <button
                onClick={() => setIsMicOn(!isMicOn)}
                title="Toggle microphone"
                type="button"
              >
                {isMicOn ? <Mic /> : <MicOff />}
              </button>

              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                title="Toggle camera"
                type="button"
              >
                {isVideoOn ? <Video /> : <VideoOff />}
              </button>

              <button
                className="end-call-button"
                title="End session"
                type="button"
              >
                <PhoneOff />
              </button>
            </div>
          </section>

          <section className="chat-panel">
            <div className="panel-header">
              <MessageCircle size={18} />
              <span>Session Chat</span>
            </div>

            <div className="chat-empty">
              <MessageCircle size={32} />
              <p>No messages yet</p>
              <span>Start the conversation.</span>
            </div>

            <form
              className="chat-input"
              onSubmit={(event) => {
                event.preventDefault();
                setMessage("");
              }}
            >
              <input
                type="text"
                placeholder="Type a message..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />

              <button type="submit" disabled={!message.trim()}>
                <Send size={18} />
              </button>
            </form>
          </section>
        </aside>
      </main>
    </div>
  );
}

export default SessionRoom;
