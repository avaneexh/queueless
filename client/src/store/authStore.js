import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { api } from "../lib/api";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      loading: false,
      error: "",
      async login(values) {
        set({ loading: true, error: "" });

        try {
          const { data } = await api.post("/auth/login", values);
          set({
            token: data.token,
            user: data.user,
            loading: false,
          });
          return { ok: true, user: data.user };
        } catch (error) {
          const message = error.response?.data?.message || "Unable to sign in";
          set({ loading: false, error: message });
          return { ok: false, message };
        }
      },
      async loadCurrentUser() {
        if (!get().token) {
          return;
        }

        try {
          const { data } = await api.get("/auth/me");
          set({ user: data.user });
        } catch {
          set({ token: null, user: null });
        }
      },
      logout() {
        set({ token: null, user: null, error: "" });
      },
    }),
    {
      name: "queueless-auth",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

