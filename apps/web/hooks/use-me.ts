"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useState } from "react";

import { api } from "@/lib/api";
import type { Me } from "@/lib/types";

export function useMe() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setMe(null);
      setLoading(false);
      return;
    }
    try {
      const token = await getToken();
      if (!token) {
        setMe(null);
        setLoading(false);
        return;
      }
      const profile = await api<Me>("/me", { token });
      setMe(profile);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your profile.");
    } finally {
      setLoading(false);
    }
  }, [getToken, isLoaded, isSignedIn]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { me, error, loading, refresh, getToken, isLoaded, isSignedIn };
}
