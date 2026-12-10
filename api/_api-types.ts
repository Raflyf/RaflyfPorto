/**
 * Shared serverless handler contracts for api/*.ts.
 * Mirrors the small Vercel helper surface the handlers use
 * (req/res.status().json() chaining). `body` stays `any` like
 * VercelRequest: every handler validates it through the security
 * helpers (readJsonBody, applyCors, enforceRateLimit) before use.
 */
export interface ApiRequest {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: any;
  query?: Record<string, string | string[]>;
  [key: string]: unknown;
}

export interface ApiResponse {
  statusCode: number;
  headersSent: boolean;
  status: (code: number) => ApiResponse;
  json: (data: unknown) => ApiResponse;
  send: (data: unknown) => ApiResponse;
  setHeader: (name: string, value: string) => ApiResponse;
  getHeader: (name: string) => string | string[] | undefined;
  end: (data?: string | Buffer) => void;
  write: (chunk: string | Buffer) => boolean;
  writeHead: (statusCode: number, headers?: Record<string, string>) => ApiResponse;
}

export type ApiHandler = (req: ApiRequest, res: ApiResponse) => void | Promise<void>;
