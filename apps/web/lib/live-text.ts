import { api } from "./api";
import type { CircleMessage, CircleNotification } from "./types";

export type LiveTextPayload = {
  messages: CircleMessage[];
  notifications: CircleNotification[];
};

export function mergeById<T extends { id: string }>(current: T[], incoming: T[]) {
  if (!incoming.length) return current;
  const seen = new Set(current.map((item) => item.id));
  const next = [...current];
  for (const item of incoming) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    next.push(item);
  }
  return next;
}

function isAbortError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

export function startLiveText(options: {
  getToken: () => Promise<string | null>;
  groupId?: string;
  afterMessage?: string;
  afterNotification?: string;
  onPayload: (payload: LiveTextPayload) => void;
}) {
  const controller = new AbortController();
  let afterMessage = options.afterMessage ?? "";
  let afterNotification = options.afterNotification ?? "";
  let stopped = false;

  async function loop() {
    while (!stopped) {
      const token = await options.getToken();
      if (!token || stopped) return;

      const params = new URLSearchParams();
      if (options.groupId) params.set("groupId", options.groupId);
      if (afterMessage) params.set("afterMessage", afterMessage);
      if (afterNotification) params.set("afterNotification", afterNotification);
      params.set("wait", "20000");

      try {
        const payload = await api<LiveTextPayload>(`/circle/live?${params.toString()}`, {
          token,
          signal: controller.signal,
        });
        if (stopped) return;
        if (payload.messages.length) {
          afterMessage = payload.messages[payload.messages.length - 1]?.id ?? afterMessage;
        }
        if (payload.notifications.length) {
          afterNotification =
            payload.notifications[payload.notifications.length - 1]?.id ?? afterNotification;
        }
        if (payload.messages.length || payload.notifications.length) {
          options.onPayload(payload);
        }
      } catch (error) {
        if (stopped || isAbortError(error)) return;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }
  }

  void loop();

  return () => {
    stopped = true;
    controller.abort();
  };
}
