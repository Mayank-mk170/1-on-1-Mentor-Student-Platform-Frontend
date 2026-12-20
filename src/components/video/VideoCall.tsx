
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
} from "lucide-react";

import "./VideoCall.css";

import { websocketService } from "../../services/websocketService";

import type {
  VideoSignalMessage,
} from "../../services/websocketService";

interface VideoCallProps {
  sessionId: string;

  // Parent handles mentor/student meeting-ending actions.
  onEndMeeting: (
    notifyRemote: () => void,
    stopLocal: () => void
  ) => Promise<void>;

  // Called when the other participant ends the meeting.
  onRemoteEnd: () => void;
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export default function VideoCall({
  sessionId,
  onEndMeeting,
  onRemoteEnd,
}: VideoCallProps) {

  // ==========================================
  // VIDEO ELEMENTS
  // ==========================================

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // ==========================================
  // WEBRTC REFERENCES
  // ==========================================

  const localStreamRef = useRef<MediaStream | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);

  const subscriptionRef = useRef<{
    unsubscribe: () => void;
  } | null>(null);

  // Unique ID for this browser instance.
  const clientIdRef = useRef<string>(crypto.randomUUID());

  // Prevent automatic call from starting more than once.
  const hasStartedRef = useRef(false);

  // Perfect Negotiation state.
  const politeRef = useRef(false);
  const makingOfferRef = useRef(false);
  const ignoreOfferRef = useRef(false);
  const settingRemoteAnswerRef = useRef(false);

  // ICE candidates received before remote SDP.
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  // ==========================================
  // COMPONENT STATE
  // ==========================================

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState("");
  const [hasLocalMedia, setHasLocalMedia] = useState(false);

  // ==========================================
  // SEND VIDEO SIGNAL
  // ==========================================

  const sendSignal = useCallback(
    (message: VideoSignalMessage) => {
      websocketService.publishVideo({
        ...message,
        sessionId,
        senderClientId: clientIdRef.current,
      });
    },
    [sessionId]
  );

  // ==========================================
  // START CAMERA
  // ==========================================

  const startCamera = async (): Promise<MediaStream> => {

    if (localStreamRef.current) {
      return localStreamRef.current;
    }

    try {
      setError("");

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

      localStreamRef.current = stream;
      setHasLocalMedia(true);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;

        void localVideoRef.current.play().catch((err) => {
          console.warn("Local video autoplay prevented:", err);
        });
      }

      setIsCameraOn(true);
      setIsMicOn(true);

      return stream;

    } catch (err) {
      console.error("Camera access error:", err);

      setError(
        "Unable to access camera or microphone. Check browser permissions."
      );

      throw err;
    }
  };

  // ==========================================
  // ADD LOCAL TRACKS
  // ==========================================

  const addLocalTracks = (
    peer: RTCPeerConnection,
    stream: MediaStream
  ) => {

    const existingTrackIds = new Set(
      peer.getSenders()
        .map((sender) => sender.track?.id)
        .filter(Boolean)
    );

    stream.getTracks().forEach((track) => {
      if (!existingTrackIds.has(track.id)) {
        peer.addTrack(track, stream);
      }
    });
  };

  // ==========================================
  // FLUSH PENDING ICE CANDIDATES
  // ==========================================

  const flushPendingCandidates = async (
    peer: RTCPeerConnection
  ) => {

    const candidates = pendingCandidatesRef.current;
    pendingCandidatesRef.current = [];

    for (const candidate of candidates) {
      try {
        await peer.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      } catch (err) {
        if (!ignoreOfferRef.current) {
          throw err;
        }
      }
    }
  };

  // ==========================================
  // STOP CALL
  // ==========================================

  function stopCall(notifyRemote = true) {

    if (notifyRemote) {
      try {
        sendSignal({
          sessionId,
          type: "END_CALL",
        });
      } catch (err) {
        console.error("Unable to notify remote participant:", err);
      }
    }

    localStreamRef.current
      ?.getTracks()
      .forEach((track) => track.stop());

    localStreamRef.current = null;

    peerRef.current?.close();
    peerRef.current = null;

    pendingCandidatesRef.current = [];

    makingOfferRef.current = false;
    ignoreOfferRef.current = false;
    settingRemoteAnswerRef.current = false;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    setIsCameraOn(false);
    setIsMicOn(false);
    setIsCallActive(false);
    setIsConnecting(false);
    setHasLocalMedia(false);
  }

  // ==========================================
  // END MEETING
  // ==========================================

  const handleEndMeeting = async () => {

    const confirmed = window.confirm(
      "Are you sure you want to end or leave this meeting?"
    );

    if (!confirmed) return;

    try {
      await onEndMeeting(
        // Notify the other participant.
        () => {
          sendSignal({
            sessionId,
            type: "END_CALL",
          });
        },

        // Stop only this browser's local video call.
        () => {
          stopCall(false);
        }
      );

    } catch (err) {
      console.error("Meeting end failed:", err);
    }
  };

  // ==========================================
  // CREATE PEER CONNECTION
  // ==========================================

  const createPeerConnection = useCallback(() => {

    if (peerRef.current) {
      return peerRef.current;
    }

    const peer = new RTCPeerConnection(ICE_SERVERS);

    peer.ontrack = (event) => {

      const remoteStream =
        event.streams[0] ||
        new MediaStream([event.track]);

      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;

        void remoteVideoRef.current.play().catch((err) => {
          console.warn("Remote video autoplay prevented:", err);
        });
      }
    };

    peer.onicecandidate = (event) => {

      if (event.candidate) {
        try {
          sendSignal({
            sessionId,
            type: "ICE_CANDIDATE",
            candidate: event.candidate.toJSON(),
          });
        } catch (err) {
          console.error("Unable to send ICE candidate:", err);
        }
      }
    };

    peer.onconnectionstatechange = () => {

      console.log(
        "WebRTC connection:",
        peer.connectionState
      );

      if (peer.connectionState === "connected") {
        setIsCallActive(true);
        setIsConnecting(false);
        setError("");

      } else if (peer.connectionState === "connecting") {
        setIsConnecting(true);

      } else if (peer.connectionState === "disconnected") {
        setIsConnecting(true);
        setError("Connection interrupted. Waiting to reconnect.");

      } else if (peer.connectionState === "failed") {
        setIsConnecting(false);
        setError(
          "WebRTC connection failed. A TURN server may be required."
        );

      } else if (peer.connectionState === "closed") {
        setIsCallActive(false);
        setIsConnecting(false);
      }
    };

    peerRef.current = peer;

    return peer;

  }, [sendSignal, sessionId]);

  // ==========================================
  // HANDLE INCOMING SIGNALS
  // ==========================================

  const handleSignal = useCallback(
    async (message: VideoSignalMessage) => {

      if (message.sessionId !== sessionId) return;

      // Ignore this browser's own broadcast.
      if (
        message.senderClientId &&
        message.senderClientId === clientIdRef.current
      ) {
        return;
      }

      try {

        // Handle remote meeting termination.
        if (message.type === "END_CALL") {
          stopCall(false);
          onRemoteEnd();
          return;
        }

        const peer = createPeerConnection();

        // ======================================
        // OFFER
        // ======================================

        if (message.type === "OFFER" && message.sdp) {

          const offerCollision =
            makingOfferRef.current ||
            (
              peer.signalingState !== "stable" &&
              !settingRemoteAnswerRef.current
            );

          const ignoreOffer =
            !politeRef.current && offerCollision;

          ignoreOfferRef.current = ignoreOffer;

          if (ignoreOffer) {
            console.log("Ignoring colliding offer");
            return;
          }

          if (offerCollision) {
            console.log("Resolving offer collision");

            await peer.setLocalDescription({
              type: "rollback",
            });
          }

          // Ensure local media exists.
          const stream = await startCamera();

          addLocalTracks(peer, stream);

          await peer.setRemoteDescription(
            new RTCSessionDescription(message.sdp)
          );

          await flushPendingCandidates(peer);

          const answer = await peer.createAnswer();

          await peer.setLocalDescription(answer);

          if (peer.localDescription) {
            sendSignal({
              sessionId,
              type: "ANSWER",
              sdp: peer.localDescription.toJSON(),
            });
          }

          setIsConnecting(true);

          console.log("Video answer sent");
        }

        // ======================================
        // ANSWER
        // ======================================

        else if (message.type === "ANSWER" && message.sdp) {

          if (peer.signalingState !== "have-local-offer") {
            console.warn(
              "Ignoring unexpected ANSWER. Current state:",
              peer.signalingState
            );

            return;
          }

          await peer.setRemoteDescription(
            new RTCSessionDescription(message.sdp)
          );

          await flushPendingCandidates(peer);

          setIsConnecting(true);

          console.log("Video answer received");
        }

        // ======================================
        // ICE CANDIDATE
        // ======================================

        else if (
          message.type === "ICE_CANDIDATE" &&
          message.candidate
        ) {

          if (ignoreOfferRef.current) {
            return;
          }

          if (peer.remoteDescription) {
            await peer.addIceCandidate(
              new RTCIceCandidate(message.candidate)
            );

          } else {
            pendingCandidatesRef.current.push(
              message.candidate
            );

            console.log(
              "ICE candidate queued until remote description arrives"
            );
          }
        }

      } catch (err) {

        console.error("Video signaling error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to establish the video connection."
        );
      }
    },
    [sessionId, createPeerConnection, sendSignal, onRemoteEnd]
  );

  // ==========================================
  // START CALL
  // ==========================================

  const startCall = async () => {

    if (isConnecting || isCallActive) return;

    try {
      setError("");
      setIsConnecting(true);

      const stream = await startCamera();

      const peer = createPeerConnection();

      addLocalTracks(peer, stream);

      makingOfferRef.current = true;

      try {
        const offer = await peer.createOffer();

        await peer.setLocalDescription(offer);

      } finally {
        makingOfferRef.current = false;
      }

      if (!peer.localDescription) {
        throw new Error("Unable to create local offer");
      }

      sendSignal({
        sessionId,
        type: "OFFER",
        sdp: peer.localDescription.toJSON(),
      });

      console.log("Video offer sent");

    } catch (err) {

      console.error("Unable to start call:", err);

      setIsConnecting(false);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to start video call."
      );
    }
  };

  // ==========================================
  // MICROPHONE CONTROL
  // ==========================================

  const toggleMicrophone = () => {

    const stream = localStreamRef.current;

    if (!stream) return;

    const enabled = !isMicOn;

    stream.getAudioTracks().forEach((track) => {
      track.enabled = enabled;
    });

    setIsMicOn(enabled);
  };

  // ==========================================
  // CAMERA CONTROL
  // ==========================================

  const toggleCamera = () => {

    const stream = localStreamRef.current;

    if (!stream) return;

    const enabled = !isCameraOn;

    stream.getVideoTracks().forEach((track) => {
      track.enabled = enabled;
    });

    setIsCameraOn(enabled);
  };

  // ==========================================
  // VIDEO SUBSCRIPTION
  // ==========================================

  useEffect(() => {

    if (!sessionId) return;

    const localId = clientIdRef.current;

    politeRef.current = false;

    try {

      subscriptionRef.current =
        websocketService.subscribeVideo(
          sessionId,
          (message) => {

            if (message.senderClientId) {
              politeRef.current =
                localId.localeCompare(message.senderClientId) < 0;
            }

            void handleSignal(message);
          }
        );

      // ======================================
      // AUTOMATIC CALL START WHEN JOINING
      // ======================================

      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        void startCall();
      }

    } catch (err) {

      console.error("Video subscription error:", err);

      setError(
        "Video signaling is unavailable. Check the session connection."
      );
    }

    return () => {

      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;

      stopCall(false);
    };

  }, [sessionId, handleSignal]);

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="video-call-container">

      {/* VIDEO HEADER */}

      <div className="video-call-header">

        <div>
          <h2>Video Session</h2>
          <p>Session ID: {sessionId}</p>
        </div>

        <span className={`video-status ${isCallActive ? "active" : ""}`}>
          {isConnecting
            ? "Connecting..."
            : isCallActive
              ? "Call Active"
              : "Not Connected"}
        </span>

      </div>

      {/* ERROR */}

      {error && (
        <div className="video-error">
          {error}
        </div>
      )}

      {/* VIDEO GRID */}

      <div className="video-grid">

        <div className="video-box">

          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
          />

          <span>You</span>

        </div>

        <div className="video-box remote-video">

          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
          />

          <span>Other Participant</span>

        </div>

      </div>

      {/* VIDEO CONTROLS */}

      <div className="video-controls">

        {/* MICROPHONE */}

        {hasLocalMedia && (
          <>
            <button
              type="button"
              className={`video-icon-btn ${!isMicOn ? "control-off" : ""}`}
              onClick={toggleMicrophone}
              title={isMicOn ? "Mute microphone" : "Unmute microphone"}
              aria-label={isMicOn ? "Mute microphone" : "Unmute microphone"}
            >
              {isMicOn ? (
                <Mic size={19} />
              ) : (
                <MicOff size={19} />
              )}
            </button>

            {/* CAMERA */}

            <button
              type="button"
              className={`video-icon-btn ${!isCameraOn ? "control-off" : ""}`}
              onClick={toggleCamera}
              title={isCameraOn ? "Turn camera off" : "Turn camera on"}
              aria-label={isCameraOn ? "Turn camera off" : "Turn camera on"}
            >
              {isCameraOn ? (
                <Video size={19} />
              ) : (
                <VideoOff size={19} />
              )}
            </button>
          </>
        )}

        {/* SINGLE END MEETING BUTTON */}

        <button
          type="button"
          className="video-btn end-call-icon"
          onClick={handleEndMeeting}
          title="End Meeting"
          aria-label="End Meeting"
        >
          <PhoneOff size={19} />
          End Meeting
        </button>

      </div>

    </div>
  );
}
