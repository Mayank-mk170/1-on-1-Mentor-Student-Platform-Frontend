import { Client } from "@stomp/stompjs";
import type { IMessage, StompSubscription } from "@stomp/stompjs";

// ==========================================
// API AND WEBSOCKET CONFIGURATION
// ==========================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

const WS_BASE_URL = API_BASE_URL
  .replace(/^https:/, "wss:")
  .replace(/^http:/, "ws:");

// ==========================================
// CODE EDITOR TYPES
// ==========================================

export interface CodeMessage {
  sessionId: string;
  code: string;
}

// ==========================================
// CHAT TYPES
// ==========================================

export interface ChatMessage {
  id: string;
  sessionId: string;
  senderId: string;
  senderName: string;
  content: string;
  sentAt: string;
}

export interface ChatMessageRequest {
  sessionId: string;
  content: string;
}

// ==========================================
// VIDEO SIGNALING TYPES
// ==========================================

export type VideoSignalType =
  | "OFFER"
  | "ANSWER"
  | "ICE_CANDIDATE"
  | "END_CALL";

export interface VideoSignalMessage {
  sessionId: string;
  type: VideoSignalType;
  senderId?: string;
  senderClientId?: string;
  targetId?: string;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

// ==========================================
// MANAGED SUBSCRIPTION
// ==========================================

interface ManagedSubscription {
  id: string;
  destination: string;
  callback: (message: IMessage) => void;
  active: boolean;
  subscription?: StompSubscription;
}

// ==========================================
// WEBSOCKET SERVICE
// ==========================================

class WebSocketService {
  private client: Client | null = null;

  private subscriptions = new Map<
    string,
    ManagedSubscription
  >();

  private connectionCallbacks = new Set<() => void>();

  private connectionErrors = new Set<
    (error: unknown) => void
  >();

  private nextSubscriptionId = 0;

  private isActivating = false;

  // ==========================================
  // CONNECT
  // ==========================================

  connect(
    onConnected: () => void,
    onError?: (error: unknown) => void
  ): void {

    if (this.client?.connected) {
      onConnected();
      return;
    }

    this.connectionCallbacks.add(onConnected);

    if (onError) {
      this.connectionErrors.add(onError);
    }

    // A connection is already being established.
    // Wait for its onConnect callback.
    if (this.client?.active || this.isActivating) {
      return;
    }

    const token =
      localStorage.getItem("accessToken") ||
      sessionStorage.getItem("accessToken");

    if (!token) {
      this.notifyErrors(
        new Error("Authentication token not found")
      );

      this.connectionCallbacks.clear();
      this.connectionErrors.clear();
      return;
    }

    this.isActivating = true;

    const client = new Client({
      brokerURL: `${WS_BASE_URL}/ws`,

      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },

      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      connectionTimeout: 10000,

      onConnect: () => {
        console.log("MentorHub WebSocket connected");

        this.isActivating = false;

        // Restore all active subscriptions after connection
        // and after every successful reconnection.
        this.restoreSubscriptions();

        // Notify components waiting for the initial connection.
        const callbacks = Array.from(
          this.connectionCallbacks
        );

        this.connectionCallbacks.clear();

        callbacks.forEach((callback) => {
          try {
            callback();
          } catch (error) {
            console.error(
              "WebSocket connection callback error:",
              error
            );
          }
        });
      },

      onDisconnect: () => {
        console.warn("MentorHub WebSocket disconnected");
        this.isActivating = false;
      },

      onStompError: (frame) => {
        const error = new Error(
          frame.headers["message"] ||
          "STOMP connection error"
        );

        console.error("STOMP error:", error.message);

        this.notifyErrors(error);
      },

      onWebSocketError: (error) => {
        console.error("WebSocket error:", error);
        this.notifyErrors(error);
      },

      onWebSocketClose: () => {
        console.warn(
          "WebSocket connection closed. Reconnecting..."
        );
      },
    });

    this.client = client;

    try {
      client.activate();
    } catch (error) {
      this.isActivating = false;
      this.notifyErrors(error);
    }
  }

  // ==========================================
  // ERROR CALLBACKS
  // ==========================================

  private notifyErrors(error: unknown): void {
    this.connectionErrors.forEach((callback) => {
      try {
        callback(error);
      } catch (callbackError) {
        console.error(
          "WebSocket error callback failed:",
          callbackError
        );
      }
    });
  }

  // ==========================================
  // CONNECTION STATUS
  // ==========================================

  isConnected(): boolean {
    return !!this.client?.connected;
  }

  // ==========================================
  // MANAGED SUBSCRIPTION
  // ==========================================

  private addSubscription(
    destination: string,
    callback: (message: IMessage) => void
  ): { unsubscribe: () => void } {

    if (!this.client?.connected) {
      throw new Error("WebSocket is not connected");
    }

    const id = `mentorhub-sub-${++this.nextSubscriptionId}`;

    const managed: ManagedSubscription = {
      id,
      destination,
      callback,
      active: true,
    };

    this.subscriptions.set(id, managed);

    this.activateSubscription(managed);

    return {
      unsubscribe: () => {
        const current = this.subscriptions.get(id);

        if (!current) return;

        current.active = false;

        try {
          current.subscription?.unsubscribe();
        } catch (error) {
          console.warn(
            "Subscription cleanup warning:",
            error
          );
        }

        this.subscriptions.delete(id);
      },
    };
  }

  // ==========================================
  // ACTIVATE SUBSCRIPTION
  // ==========================================

  private activateSubscription(
    managed: ManagedSubscription
  ): void {

    if (!this.client?.connected || !managed.active) {
      return;
    }

    managed.subscription = this.client.subscribe(
      managed.destination,
      (message: IMessage) => {
        if (!managed.active) return;

        try {
          managed.callback(message);
        } catch (error) {
          console.error(
            "WebSocket message callback error:",
            error
          );
        }
      }
    );
  }

  // ==========================================
  // RESTORE SUBSCRIPTIONS
  // ==========================================

  private restoreSubscriptions(): void {

    if (!this.client?.connected) return;

    console.log(
      "Restoring WebSocket subscriptions:",
      this.subscriptions.size
    );

    this.subscriptions.forEach((managed) => {
      if (managed.active) {
        this.activateSubscription(managed);
      }
    });
  }

  // ==========================================
  // PUBLISH MESSAGE
  // ==========================================

  private publishMessage(
    destination: string,
    message: unknown
  ): void {

    if (!this.client?.connected) {
      const error = new Error(
        `Cannot publish to ${destination}: WebSocket is not connected`
      );

      console.error(error.message);

      throw error;
    }

    this.client.publish({
      destination,
      body: JSON.stringify(message),
    });
  }

  // ==========================================
  // CODE EDITOR SUBSCRIPTION
  // ==========================================

  subscribe(
    sessionId: string,
    callback: (message: CodeMessage) => void
  ): { unsubscribe: () => void } {

    return this.addSubscription(
      `/topic/session/${sessionId}`,
      (message) => {
        try {
          const data: CodeMessage = JSON.parse(message.body);
          callback(data);
        } catch (error) {
          console.error(
            "Failed to parse code message:",
            error
          );
        }
      }
    );
  }

  // ==========================================
  // CODE EDITOR PUBLISH
  // ==========================================

  publish(message: CodeMessage): void {
    this.publishMessage("/app/code", message);
  }

  // ==========================================
  // CHAT SUBSCRIPTION
  // ==========================================

  subscribeChat(
    sessionId: string,
    callback: (message: ChatMessage) => void
  ): { unsubscribe: () => void } {

    return this.addSubscription(
      `/topic/session/${sessionId}/chat`,
      (message) => {
        try {
          const data: ChatMessage = JSON.parse(message.body);
          callback(data);
        } catch (error) {
          console.error(
            "Failed to parse chat message:",
            error
          );
        }
      }
    );
  }

  // ==========================================
  // CHAT PUBLISH
  // ==========================================

  publishChat(message: ChatMessageRequest): void {
    this.publishMessage("/app/chat", message);
  }

  // ==========================================
  // VIDEO SUBSCRIPTION
  // ==========================================

  subscribeVideo(
    sessionId: string,
    callback: (message: VideoSignalMessage) => void
  ): { unsubscribe: () => void } {

    return this.addSubscription(
      `/topic/session/${sessionId}/video`,
      (message) => {
        try {
          const data: VideoSignalMessage = JSON.parse(
            message.body
          );

          callback(data);
        } catch (error) {
          console.error(
            "Failed to parse video signal:",
            error
          );
        }
      }
    );
  }

  // ==========================================
  // VIDEO SIGNAL PUBLISH
  // ==========================================

  publishVideo(message: VideoSignalMessage): void {
    this.publishMessage("/app/video/signal", message);
  }

  // ==========================================
  // DISCONNECT
  // ==========================================

  disconnect(): void {

    if (!this.client) return;

    const client = this.client;

    this.client = null;
    this.isActivating = false;

    this.subscriptions.forEach((managed) => {
      managed.subscription = undefined;
    });

    this.subscriptions.clear();
    this.connectionCallbacks.clear();
    this.connectionErrors.clear();

    void client.deactivate();

    console.log("MentorHub WebSocket disconnected manually");
  }
}

export const websocketService = new WebSocketService();