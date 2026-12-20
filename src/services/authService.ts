
import api from "./api";

export type UserRole = "STUDENT" | "MENTOR";

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface RegisterResponse {
  message: string;
  id?: string;
  fullName?: string;
  email?: string;
  role?: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  id: string;
  token: string;
  email: string;
  role: UserRole;
}

// Register new student or mentor
export const registerUser = async (
  data: RegisterRequest
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>(
    "/api/auth/register",
    data
  );

  return response.data;
};

// Login existing student or mentor
export const loginUser = async (
  data: LoginRequest
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    "/api/auth/login",
    data
  );

  return response.data;
};
