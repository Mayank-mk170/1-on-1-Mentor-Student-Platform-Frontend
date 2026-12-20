
import api from "./api";

export type ExecutionLanguage =
  | "java"
  | "javascript"
  | "typescript"
  | "python";

export interface CodeExecutionRequest {
  language: ExecutionLanguage;
  code: string;
  input?: string;
}

export interface CodeExecutionResponse {
  output: string | null;
  error: string | null;
  status: string;
  exitCode: number | null;
  signal: number | null;
  truncated: boolean;
  time: string | null;
  total: string | null;
  memory: string | null;
}

export const executeCode = async (
  request: CodeExecutionRequest
): Promise<CodeExecutionResponse> => {
  const response = await api.post<CodeExecutionResponse>(
    "/api/code/execute",
    {
      language: request.language,
      code: request.code,
      input: request.input ?? "",
    }
  );

  return response.data;
};
