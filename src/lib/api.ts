export type BackendRole = "admin" | "director" | "transport_manager" | "accountant" | "workshop_staff";

export type UiRole = "Director" | "Transport Manager" | "Accountant" | "Workshop Staff";

export interface ApiProfile {
  id: string;
  user_id: string;
  company_name: string;
  user_name: string;
  brand_color: string;
  fleet_prefix: string;
  is_onboarded: boolean;
  account_status: string;
  email: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ClientCompany {
  id: string;
  name: string;
  country: string;
  fleet_size: number;
  active_users: number;
  drivers: number;
  plan: string;
  tracking_tier: string;
  tracking_devices: number;
  status: string;
  billing_status: string;
  contact_email: string | null;
  contact_phone: string | null;
  fleet_prefix: string;
  owner_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles: BackendRole[];
  profile: ApiProfile | null;
  company: ClientCompany | null;
}

export interface PendingUser extends ApiProfile {
  is_onboarded?: boolean;
}

export interface AiFeature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  alerts: number;
  accuracy: number;
  predictions: number;
  created_at: string;
  updated_at: string;
}

export interface PlatformIntegration {
  id: string;
  name: string;
  category: string;
  status: string;
  usage_info: string;
  created_at: string;
  updated_at: string;
}

export interface PlatformCountry {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsSummary {
  companies: number;
  users: number;
  pending_users: number;
  fleet_size: number;
  fleet_by_country: Array<{ country: string; fleet_size: number }>;
}

export interface SupportOverview {
  latest_companies: ClientCompany[];
  latest_profiles: PendingUser[];
}

export interface AuthPayload {
  token: string;
  user: AuthUser;
  message?: string;
}

type RequestOptions = RequestInit & {
  skipAuth?: boolean;
};

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
const TOKEN_KEY = "nexuz-token";

function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    return;
  }

  localStorage.removeItem(TOKEN_KEY);
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      Object.values(data?.errors || {})?.flat?.()?.[0] ||
      `Request failed with status ${response.status}`;
    throw new Error(String(message));
  }

  return data as T;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { skipAuth = false, headers, body, ...rest } = options;
  const token = getStoredToken();

  const response = await fetch(`${API_BASE_URL}/${path}`, {
    ...rest,
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body,
  });

  return parseResponse<T>(response);
}

export function hasRole(user: AuthUser | null, role: BackendRole): boolean {
  return !!user?.roles?.includes(role);
}

export function toUiRole(user: AuthUser | null): UiRole {
  const primaryRole = user?.roles?.[0];

  switch (primaryRole) {
    case "transport_manager":
      return "Transport Manager";
    case "accountant":
      return "Accountant";
    case "workshop_staff":
      return "Workshop Staff";
    default:
      return "Director";
  }
}

export const api = {
  auth: {
    getToken: getStoredToken,
    clearToken: () => setStoredToken(null),
    async login(email: string, password: string): Promise<AuthPayload> {
      const payload = await request<AuthPayload>("auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
        skipAuth: true,
      });
      setStoredToken(payload.token);
      return payload;
    },
    async register(email: string, password: string, name?: string): Promise<AuthPayload> {
      const payload = await request<AuthPayload>("auth/register", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          password_confirmation: password,
          name,
        }),
        skipAuth: true,
      });
      setStoredToken(payload.token);
      return payload;
    },
    async me(): Promise<AuthUser> {
      const payload = await request<{ user: AuthUser }>("auth/me");
      return payload.user;
    },
    async logout(): Promise<void> {
      try {
        await request<{ message: string }>("auth/logout", { method: "POST" });
      } finally {
        setStoredToken(null);
      }
    },
    async forgotPassword(email: string): Promise<void> {
      await request<{ message: string }>("auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        skipAuth: true,
      });
    },
    async resetPassword(token: string, email: string, password: string): Promise<void> {
      await request<{ message: string }>("auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token,
          email,
          password,
          password_confirmation: password,
        }),
        skipAuth: true,
      });
    },
    async updatePassword(currentPassword: string, password: string): Promise<void> {
      await request<{ message: string }>("auth/password", {
        method: "PUT",
        body: JSON.stringify({
          current_password: currentPassword,
          password,
          password_confirmation: password,
        }),
      });
    },
  },
  async completeOnboarding(payload: {
    company_name: string;
    user_name: string;
    brand_color: string;
    fleet_prefix: string;
    role: Exclude<BackendRole, "admin">;
  }) {
    return request<{ message: string; profile: ApiProfile; company: ClientCompany }>("onboarding", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async listTrucks() {
    return request<any[]>("trucks");
  },
  async createTruck(payload: Record<string, unknown>) {
    return request<any>("trucks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async listDrivers() {
    return request<any[]>("drivers");
  },
  async createDriver(payload: Record<string, unknown>) {
    return request<any>("drivers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async listJobCards() {
    return request<any[]>("job-cards");
  },
  async listLoadingOrders() {
    return request<any[]>("loading-orders");
  },
  async createLoadingOrder(payload: Record<string, unknown>) {
    return request<any>("loading-orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async listInvoices() {
    return request<any[]>("invoices");
  },
  async createInvoice(payload: Record<string, unknown>) {
    return request<any>("invoices", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async updateInvoice(id: string, payload: Record<string, unknown>) {
    return request<any>(`invoices/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  async getDailyReport() {
    return request<{ summary: Record<string, number>; generated_at: string }>("ai/daily-report");
  },
  async getFleetAlerts() {
    return request<{ alerts: any[]; count: number }>("ai/fleet-alerts");
  },
  admin: {
    async listPendingUsers(): Promise<PendingUser[]> {
      return request<PendingUser[]>("admin/users/pending");
    },
    async listApprovedUsers(): Promise<PendingUser[]> {
      return request<PendingUser[]>("admin/users/approved");
    },
    async approveUser(userId: string): Promise<void> {
      await request(`admin/users/${userId}/approve`, { method: "POST" });
    },
    async rejectUser(userId: string): Promise<void> {
      await request(`admin/users/${userId}/reject`, { method: "POST" });
    },
    async listCompanies(): Promise<ClientCompany[]> {
      return request<ClientCompany[]>("admin/companies");
    },
    async createCompany(payload: Partial<ClientCompany>): Promise<ClientCompany> {
      return request<ClientCompany>("admin/companies", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async updateCompany(id: string, payload: Partial<ClientCompany>): Promise<ClientCompany> {
      return request<ClientCompany>(`admin/companies/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    },
    async deleteCompany(id: string): Promise<void> {
      await request(`admin/companies/${id}`, { method: "DELETE" });
    },
    async getAnalyticsSummary(): Promise<AnalyticsSummary> {
      return request<AnalyticsSummary>("admin/analytics/summary");
    },
    async getSupportOverview(): Promise<SupportOverview> {
      return request<SupportOverview>("admin/support/overview");
    },
    async listIntegrations(): Promise<PlatformIntegration[]> {
      return request<PlatformIntegration[]>("admin/integrations");
    },
    async listCountries(): Promise<{ countries: PlatformCountry[] }> {
      return request<{ countries: PlatformCountry[] }>("admin/settings");
    },
    async listAiFeatures(): Promise<AiFeature[]> {
      return request<AiFeature[]>("admin/ai-features");
    },
    async updateAiFeature(id: string, payload: Partial<AiFeature>): Promise<AiFeature> {
      return request<AiFeature>(`admin/ai-features/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    },
  },
};
