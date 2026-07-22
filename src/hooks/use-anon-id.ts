"use client";

import { useEffect, useState } from "react";

import { getAnonSession } from "@/lib/anon-session-client";

/**
 * Returns the anonymous session id, creating one via a server action on
 * first use if none exists yet. Returns null until resolved — treat null as
 * "not ready yet", not "no session".
 */
export function useAnonId(): string | null {
  const [anonId, setAnonId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getAnonSession().then((id) => {
      if (!cancelled) setAnonId(id);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return anonId;
}
