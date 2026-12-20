
import api from "./api";

// ==========================================
// SESSION TYPES
// ==========================================

export type SessionStatus =
  | "REQUESTED"
  | "INVITED"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface SessionResponse {
  id: string;
  mentorId: string;
  mentorName: string;
  studentId: string | null;
  studentName: string | null;
  title: string;
  description: string;
  startAt: string | null;
  endAt: string | null;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface JoinSessionResponse {
  message: string;
  sessionId: string;
  sessionStatus: string;
  participantRole: string;
  sessionRoom: string;
}

export interface CreateMentorSessionRequest {
  title: string;
  description: string;
  studentEmail: string;
}

export interface SessionInvitationResponse {
  message: string;
  sessionId: string;
  invitationToken: string;
  invitationLink: string;
  invitationExpiresAt: string;
}

export interface AcceptSessionInvitationRequest {
  invitationToken: string;
}

export interface SessionStatusResponse {
  message: string;
  sessionId: string;
  status: SessionStatus;
}

export interface SessionInvitationDetailsResponse {
  sessionId: string;
  mentorName: string;
  title: string;
  description: string;
  startAt: string | null;
  endAt: string | null;
  invitationExpiresAt: string;
}

// ==========================================
// STUDENT: GET MY SESSIONS
// ==========================================

export const getStudentSessions = async (
  page = 0,
  size = 10
): Promise<PageResponse<SessionResponse>> => {
  const response = await api.get<PageResponse<SessionResponse>>(
    "/api/sessions/my",
    { params: { page, size } }
  );

  return response.data;
};

// ==========================================
// MENTOR: GET MY SESSIONS
// ==========================================

export const getMentorSessions = async (
  page = 0,
  size = 10
): Promise<PageResponse<SessionResponse>> => {
  const response = await api.get<PageResponse<SessionResponse>>(
    "/api/sessions/mentor",
    { params: { page, size } }
  );

  return response.data;
};

// ==========================================
// MENTOR: UPDATE SESSION STATUS
// ==========================================

export const updateSessionStatus = async (
  sessionId: string,
  status: "CONFIRMED" | "REJECTED"
): Promise<void> => {
  await api.patch(`/api/sessions/${sessionId}/status`, { status });
};

// ==========================================
// MENTOR: START SESSION
// ==========================================

export const startSession = async (
  sessionId: string
): Promise<void> => {
  await api.post(`/api/sessions/${sessionId}/start`);
};

// ==========================================
// MENTOR: END SESSION
// ==========================================

export const endSession = async (
  sessionId: string
): Promise<void> => {
  await api.post(`/api/sessions/${sessionId}/end`);
};

// ==========================================
// MENTOR / STUDENT: JOIN SESSION
// ==========================================

export const joinSession = async (
  sessionId: string
): Promise<JoinSessionResponse> => {
  const response = await api.post<JoinSessionResponse>(
    "/api/sessions/join",
    { sessionId }
  );

  return response.data;
};

// ==========================================
// MENTOR: CREATE SESSION INVITATION
// ==========================================

export const createMentorSession = async (
  request: CreateMentorSessionRequest
): Promise<SessionInvitationResponse> => {
  const response = await api.post<SessionInvitationResponse>(
    "/api/sessions/mentor/invitations",
    request
  );

  return response.data;
};

// ==========================================
// PUBLIC: GET INVITATION DETAILS
// ==========================================

export const getSessionInvitation = async (
  token: string
): Promise<SessionInvitationDetailsResponse> => {
  const response = await api.get<SessionInvitationDetailsResponse>(
    `/api/sessions/invitations/${encodeURIComponent(token)}`
  );

  return response.data;
};

// ==========================================
// STUDENT: ACCEPT INVITATION USING TOKEN
// ==========================================

export const acceptSessionInvitation = async (
  request: AcceptSessionInvitationRequest
): Promise<SessionStatusResponse> => {
  const response = await api.post<SessionStatusResponse>(
    "/api/sessions/invitations/accept",
    request
  );

  return response.data;
};

// ==========================================
// STUDENT: ACCEPT INVITATION FROM DASHBOARD
// ==========================================

export const acceptSessionInvitationById = async (
  sessionId: string
): Promise<SessionStatusResponse> => {
  const response = await api.patch<SessionStatusResponse>(
    `/api/sessions/${sessionId}/invitation/accept`
  );

  return response.data;
};

// ==========================================
// STUDENT: DECLINE INVITATION USING SESSION ID
// ==========================================

export const declineSessionInvitation = async (
  sessionId: string
): Promise<SessionStatusResponse> => {
  const response = await api.patch<SessionStatusResponse>(
    `/api/sessions/${sessionId}/invitation/decline`
  );

  return response.data;
};


export const scheduleSession = async (
  sessionId: string,
  startAt: string,
  endAt: string
): Promise<SessionResponse> => {
  const response = await api.patch<SessionResponse>(
    `/api/sessions/${sessionId}/schedule`,
    {
      startAt,
      endAt,
    }
  );

  return response.data;
};