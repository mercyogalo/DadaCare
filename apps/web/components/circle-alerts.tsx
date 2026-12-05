"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { IconBell, IconVolume, IconVolumeOff } from "@/components/icons";
import { api } from "@/lib/api";
import { cn } from "@/lib/cn";
import { startLiveText } from "@/lib/live-text";
import { playNotificationSound, unlockNotificationSound } from "@/lib/notification-sound";
import type { CircleNotification } from "@/lib/types";

const SOUND_KEY = "dadacare-circle-sound";

type CircleAlertValue = {
  unread: number;
  soundOn: boolean;
  toggleSound: () => Promise<void>;
};

const CircleAlertContext = createContext<CircleAlertValue | null>(null);

export function CircleAlertProvider({ children }: { children: ReactNode }) {
  const { getToken, isSignedIn } = useAuth();
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const soundOnRef = useRef(false);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    setSoundOn(window.localStorage.getItem(SOUND_KEY) === "on");
  }, []);

  useEffect(() => {
    if (!isSignedIn || pathname !== "/circle") return;
    async function markRead() {
      const token = await getToken();
      if (!token) return;
      await api("/circle/notifications/read", { method: "POST", token }).catch(() => undefined);
      setUnread(0);
    }
    void markRead();
  }, [getToken, isSignedIn, pathname]);

  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    let stopLive: (() => void) | undefined;
    async function connect() {
      const token = await getToken();
      if (!token || cancelled) return;
      const items = await api<CircleNotification[]>("/circle/notifications", { token }).catch(
        () => [] as CircleNotification[],
      );
      if (cancelled) return;
      setUnread(items.filter((item) => !item.readAt).length);
      stopLive = startLiveText({
        getToken,
        afterNotification: items[0]?.id,
        onPayload: (payload) => {
          if (!payload.notifications.length) return;
          if (soundOnRef.current) playNotificationSound();
          if (pathnameRef.current === "/circle") return;
          setUnread((current) => current + payload.notifications.filter((item) => !item.readAt).length);
        },
      });
    }
    void connect();
    return () => {
      cancelled = true;
      stopLive?.();
    };
  }, [getToken, isSignedIn]);

  const toggleSound = useCallback(async () => {
    await unlockNotificationSound();
    setSoundOn((current) => {
      const next = !current;
      window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
      if (next) playNotificationSound();
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ unread, soundOn, toggleSound }),
    [unread, soundOn, toggleSound],
  );

  return <CircleAlertContext.Provider value={value}>{children}</CircleAlertContext.Provider>;
}

export function useCircleAlerts() {
  const value = useContext(CircleAlertContext);
  if (!value) {
    throw new Error("useCircleAlerts must be used inside CircleAlertProvider");
  }
  return value;
}

export function NotificationBell({
  className,
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const { unread, soundOn, toggleSound } = useCircleAlerts();
  const Icon = soundOn ? IconVolume : IconVolumeOff;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <button
        type="button"
        onClick={() => void toggleSound()}
        className="relative inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3"
        aria-pressed={soundOn}
        aria-label={soundOn ? "Turn message sounds off" : "Turn message sounds on"}
        title={soundOn ? "Sounds on" : "Sounds off"}
      >
        <Icon className="h-5 w-5" />
        {showLabel ? (
          <span className="text-sm font-semibold">{soundOn ? "Sounds on" : "Sounds off"}</span>
        ) : null}
        {unread > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-primary px-1 text-center text-[10px] font-bold text-on-primary">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>
      {!showLabel ? (
        <Link
          href="/circle"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface"
          aria-label="Open Dada Circle messages"
        >
          <IconBell className="h-5 w-5" />
          {unread > 0 ? <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary" /> : null}
        </Link>
      ) : null}
    </div>
  );
}
