import { create } from "zustand";

import { api } from "../lib/api";

const RECENT_TOKENS_KEY = "queueless-recent-token-ids";

const rememberToken = (tokenId) => {
  const raw = window.localStorage.getItem(RECENT_TOKENS_KEY);

  try {
    const parsed = raw ? JSON.parse(raw) : [];
    const next = [tokenId, ...parsed.filter((item) => item !== tokenId)].slice(0, 10);
    window.localStorage.setItem(RECENT_TOKENS_KEY, JSON.stringify(next));
  } catch {
    window.localStorage.setItem(RECENT_TOKENS_KEY, JSON.stringify([tokenId]));
  }
};

export const getRecentTokenIds = () => {
  const raw = window.localStorage.getItem(RECENT_TOKENS_KEY);

  try {
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const useQueueStore = create((set, get) => ({
  publicBusinesses: [],
  currentBusiness: null,
  trackedToken: null,
  history: [],
  dashboard: null,
  tokens: [],
  loading: false,
  actionLoading: false,
  error: "",
  async fetchPublicBusinesses() {
    set({ loading: true, error: "" });

    try {
      const { data } = await api.get("/public/businesses");
      set({ publicBusinesses: data.businesses, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Unable to load businesses",
      });
    }
  },
  async fetchBusiness(slug) {
    set({ loading: true, error: "" });

    try {
      const { data } = await api.get(`/public/businesses/${slug}`);
      set({ currentBusiness: data, loading: false });
      return data;
    } catch (error) {
      const message = error.response?.data?.message || "Unable to load business";
      set({ loading: false, error: message });
      return null;
    }
  },
  setCurrentBusiness(snapshot) {
    set({ currentBusiness: snapshot });
  },
  async joinQueue(payload) {
    set({ actionLoading: true, error: "" });

    try {
      const { data } = await api.post("/public/queues/join", payload);
      rememberToken(data.token._id);
      set({ trackedToken: data.token, actionLoading: false });
      return { ok: true, token: data.token };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to join queue";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async fetchToken(tokenId) {
    set({ loading: true, error: "" });

    try {
      const { data } = await api.get(`/public/tokens/${tokenId}`);
      set({ trackedToken: data.token, loading: false });
      return data.token;
    } catch (error) {
      const message = error.response?.data?.message || "Unable to load token";
      set({ loading: false, error: message });
      return null;
    }
  },
  setTrackedToken(token) {
    set({ trackedToken: token });
  },
  async fetchHistory(phone) {
    set({ loading: true, error: "" });

    try {
      const { data } = await api.get("/public/history", {
        params: { phone },
      });
      set({ history: data.history, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Unable to load customer history",
      });
    }
  },
  async registerBusiness(payload) {
    set({ actionLoading: true, error: "" });

    try {
      const { data } = await api.post("/businesses/register", payload);
      set({ actionLoading: false });
      return { ok: true, data };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to register business";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async fetchDashboard(params = {}) {
    set({ loading: true, error: "" });

    try {
      const [dashboardResponse, tokensResponse] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/tokens", { params }),
      ]);
      set({
        dashboard: dashboardResponse.data,
        tokens: tokensResponse.data.tokens,
        loading: false,
      });
      return dashboardResponse.data;
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.message || "Unable to load dashboard",
      });
      return null;
    }
  },
  setDashboard(snapshot) {
    set({
      dashboard: snapshot,
      tokens: snapshot?.tokens || snapshot?.recentTokens || [],
    });
  },
  async fetchTokens(params = {}) {
    try {
      const { data } = await api.get("/tokens", { params });
      set({ tokens: data.tokens });
      return data.tokens;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Unable to load tokens",
      });
      return [];
    }
  },
  async updateBusiness(businessId, payload) {
    set({ actionLoading: true, error: "" });

    try {
      await api.patch(`/businesses/${businessId}`, payload);
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to update business";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async createService(payload) {
    set({ actionLoading: true, error: "" });

    try {
      await api.post("/services", payload);
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to create service";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async updateService(serviceId, payload) {
    set({ actionLoading: true, error: "" });

    try {
      await api.patch(`/services/${serviceId}`, payload);
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to update service";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async createCounter(payload) {
    set({ actionLoading: true, error: "" });

    try {
      await api.post("/counters", payload);
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to create counter";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async updateCounter(counterId, payload) {
    set({ actionLoading: true, error: "" });

    try {
      await api.patch(`/counters/${counterId}`, payload);
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to update counter";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async serveNext(counterId, serviceId) {
    set({ actionLoading: true, error: "" });

    try {
      await api.post(`/counters/${counterId}/serve-next`, { serviceId });
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to mark next customer as serving";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
  async updateTokenStatus(tokenId, action, note = "") {
    set({ actionLoading: true, error: "" });

    try {
      await api.post(`/tokens/${tokenId}/${action}`, { note });
      await get().fetchDashboard();
      set({ actionLoading: false });
      return { ok: true };
    } catch (error) {
      const message = error.response?.data?.message || "Unable to update token";
      set({ actionLoading: false, error: message });
      return { ok: false, message };
    }
  },
}));
