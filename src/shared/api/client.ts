import axios from "axios";

const BASE = "http://localhost:4000/api/v1";
export const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = sessionStorage.getItem("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing: Promise<string> | null = null;

function logoutNow() {
  try { sessionStorage.clear(); } catch {}
  if (typeof window !== "undefined") window.location.href = "/login";
}

async function refreshToken(): Promise<string> {
  const rt = sessionStorage.getItem("refreshToken");
  if (!rt) throw new Error("no refresh token");
  const r = await axios.post(`${BASE}/auth/refresh`, { refreshToken: rt });
  sessionStorage.setItem("accessToken", r.data.accessToken);
  sessionStorage.setItem("refreshToken", r.data.refreshToken);
  return r.data.accessToken;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const cfg = error.config;
    const url: string = cfg?.url ?? "";
    const isAuth = url.includes("/auth/login") || url.includes("/auth/refresh") || url.includes("/auth/register");
    if (error.response?.status === 401 && cfg && !cfg._retry && !isAuth && typeof window !== "undefined") {
      cfg._retry = true;
      try {
        refreshing = refreshing ?? refreshToken().finally(() => { refreshing = null; });
        const token = await refreshing;
        cfg.headers.Authorization = `Bearer ${token}`;
        return api(cfg);
      } catch {
        logoutNow();
      }
    }
    return Promise.reject(error);
  }
);