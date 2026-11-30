export type AuthUser = {
  id: number | string;
  name: string;
  email: string;
  roles?: string[];
  permissions?: string[];
  mobile?: string | null;
  department?: string | null;
};

type ApiEnvelope<T> = {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: T;
  user?: T;
  errors?: Record<string, string[]>;
};

type TokenResponse = {
  token?: string;
  expires_in?: number;
};

export class AuthApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AuthApiError";
    this.status = status;
    this.errors = errors;
  }
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "/api").replace(
  /\/+$/,
  "",
);
const TOKEN_KEY = "mosaic_access_token";

let refreshInFlight: Promise<string | null> | null = null;

function getToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

function saveToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export function hasAuthToken() {
  return Boolean(getToken());
}

function endpoint(path: string) {
  return `${API_BASE_URL}/${path}`;
}

async function parseBody<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    if (response.ok) {
      throw new AuthApiError("The server returned an invalid JSON response.", 502);
    }
    return {} as T;
  }
}

function getErrorMessage(body: ApiEnvelope<unknown>, status: number) {
  return body.message ?? `Request failed (${status}).`;
}

function headersWithToken(
  headers: HeadersInit | undefined,
  token: string | null,
) {
  const result = new Headers(headers);
  result.set("Accept", "application/json");
  if (token) result.set("Authorization", `Bearer ${token}`);
  return result;
}

async function refreshAccessToken(): Promise<string | null> {
  const token = getToken();
  if (!token) return null;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const response = await fetch(endpoint("refresh"), {
        method: "POST",
        headers: headersWithToken(undefined, token),
      });
      const body = await parseBody<TokenResponse & ApiEnvelope<unknown>>(
        response,
      );

      if (!response.ok) {
        clearAuthToken();
        return null;
      }
      if (body.success === false || !body.token) {
        throw new AuthApiError(
          body.message ?? "The server could not refresh your session.",
          502,
        );
      }

      saveToken(body.token);
      return body.token;
    })().finally(() => {
      refreshInFlight = null;
    });
  }

  return refreshInFlight;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  options: { retryAfterRefresh?: boolean } = {},
): Promise<T> {
  const token = getToken();
  let response = await fetch(endpoint(path), {
    ...init,
    headers: headersWithToken(init.headers, token),
  });

  if (response.status === 401 && token && options.retryAfterRefresh !== false) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      response = await fetch(endpoint(path), {
        ...init,
        headers: headersWithToken(init.headers, refreshedToken),
      });
    } else {
      throw new AuthApiError("Your session has expired. Please sign in again.", 401);
    }
  }

  const body = await parseBody<T & ApiEnvelope<unknown>>(response);
  if (!response.ok) {
    const envelope = body as ApiEnvelope<unknown>;
    throw new AuthApiError(
      getErrorMessage(envelope, response.status),
      response.status,
      envelope.errors,
    );
  }

  return body;
}

export function authenticatedRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  return request<T>(path, init);
}

function jsonBody(value: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  };
}

async function requestAction(path: string, init: RequestInit) {
  const body = await request<ApiEnvelope<unknown>>(path, init, {
    retryAfterRefresh: false,
  });
  if (body.success !== true && body.status !== true) {
    throw new AuthApiError(
      body.message ?? "The server returned an unexpected response.",
      502,
      body.errors,
    );
  }
}

function readUser(body: ApiEnvelope<AuthUser>): AuthUser {
  const user = body.user ?? body.data;
  if (!user || typeof user !== "object" || !user.email || !user.name) {
    throw new AuthApiError("The server returned an invalid user profile.", 502);
  }
  return user;
}

export const authApi = {
  async login(email: string, password: string) {
    const body = await request<TokenResponse & ApiEnvelope<unknown>>(
      "login",
      jsonBody({ email, password }),
      { retryAfterRefresh: false },
    );
    if (body.success !== true || !body.token) {
      throw new AuthApiError("The server did not return an access token.", 502);
    }
    saveToken(body.token);
  },

  async me() {
    const body = await request<ApiEnvelope<AuthUser>>("me");
    return readUser(body);
  },

  async logout() {
    const token = getToken();
    try {
      if (token) {
        await requestAction("logout", { method: "POST" });
      }
    } finally {
      clearAuthToken();
    }
  },

  async register(values: {
    name: string;
    email: string;
    mobile?: string;
    department?: string;
    password: string;
    password_confirmation: string;
  }) {
    return requestAction("register", jsonBody(values));
  },

  async sendPasswordOtp(email: string) {
    return requestAction("send-otp", jsonBody({ email }));
  },

  async verifyPasswordOtp(email: string, otp: string) {
    return requestAction("verify-otp", jsonBody({ email, otp }));
  },

  async resetPassword(
    email: string,
    otp: string,
    newPassword: string,
    newPasswordConfirmation: string,
  ) {
    return requestAction(
      "password-reset",
      jsonBody({
        email,
        otp,
        new_password: newPassword,
        new_password_confirmation: newPasswordConfirmation,
      }),
    );
  },
};

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
