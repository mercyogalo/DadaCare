"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";

import { AppShell } from "@/components/app-shell";
import {
  IconHeart,
  IconPaperclip,
  IconPlus,
  IconSearch,
  IconSend,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_URL, api, fileUrl } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { CircleGroup, CircleMessage } from "@/lib/types";

type Toast = { title: string; body: string; groupId?: string };

export default function CirclePage() {
  const { getToken } = useAuth();
  const [groups, setGroups] = useState<CircleGroup[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<CircleMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const activeRef = useRef<string | null>(null);

  const filtered = useMemo(
    () => groups.filter((group) => group.name.toLowerCase().includes(query.toLowerCase())),
    [groups, query],
  );
  const active = groups.find((group) => group.id === activeId) ?? null;

  async function token() {
    return getToken();
  }

  async function loadGroups(selectFirst = false) {
    const list = await api<CircleGroup[]>("/circle/groups", { token: await token() });
    setGroups(list);
    if (selectFirst && !activeRef.current && list[0]) {
      setActiveId(list[0].id);
    }
  }

  async function loadMessages(groupId: string) {
    const list = await api<CircleMessage[]>(`/circle/groups/${groupId}/messages`, {
      token: await token(),
    });
    setMessages(list);
    setGroups((current) =>
      current.map((group) => (group.id === groupId ? { ...group, unreadCount: 0 } : group)),
    );
  }

  async function joinAndOpen(group: CircleGroup) {
    const auth = await token();
    if (!group.joined) {
      await api(`/circle/groups/${group.id}/join`, { method: "POST", token: auth });
      socketRef.current?.emit("join-group", group.id);
    }
    setActiveId(group.id);
    await loadGroups();
    await loadMessages(group.id);
  }

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    let cancelled = false;
    async function connect() {
      try {
        await loadGroups(true);
        const auth = await token();
        if (!auth || cancelled) return;
        const socket = io(API_URL, { auth: { token: auth } });
        socketRef.current = socket;
        socket.on("message", (message: CircleMessage) => {
          if (activeRef.current === message.groupId) {
            setMessages((current) =>
              current.some((item) => item.id === message.id) ? current : [...current, message],
            );
          } else {
            setGroups((current) =>
              current.map((group) =>
                group.id === message.groupId
                  ? {
                      ...group,
                      unreadCount: group.unreadCount + 1,
                      lastMessage: {
                        body: message.body,
                        createdAt: message.createdAt,
                        handle: message.handle,
                      },
                    }
                  : group,
              ),
            );
          }
        });
        socket.on("reaction", (payload: { messageId: string; likeCount: number; likedByMe: boolean }) => {
          setMessages((current) =>
            current.map((message) =>
              message.id === payload.messageId
                ? { ...message, likeCount: payload.likeCount, likedByMe: payload.likedByMe }
                : message,
            ),
          );
        });
        socket.on("notification", (payload: Toast) => {
          setToast(payload);
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification(payload.title, { body: payload.body });
          }
          window.setTimeout(() => setToast(null), 5000);
        });
        if (typeof Notification !== "undefined" && Notification.permission === "default") {
          void Notification.requestPermission();
        }
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Could not open Dada Circle.");
        }
      }
    }
    void connect();
    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
    };
  }, [getToken]);

  useEffect(() => {
    if (activeId) void loadMessages(activeId);
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(event: FormEvent, file?: File | null) {
    event.preventDefault();
    if (!activeId || (!draft.trim() && !file)) return;
    const form = new FormData();
    if (draft.trim()) form.append("body", draft.trim());
    if (file) form.append("file", file);
    const message = await api<CircleMessage>(`/circle/groups/${activeId}/messages`, {
      token: await token(),
      form,
    });
    setMessages((current) =>
      current.some((item) => item.id === message.id) ? current : [...current, message],
    );
    setDraft("");
  }

  async function like(id: string) {
    const payload = await api<{ messageId: string; likeCount: number; likedByMe: boolean }>(
      `/circle/messages/${id}/like`,
      { method: "POST", token: await token() },
    );
    setMessages((current) =>
      current.map((message) =>
        message.id === payload.messageId
          ? { ...message, likeCount: payload.likeCount, likedByMe: payload.likedByMe }
          : message,
      ),
    );
  }

  async function createGroup(event: FormEvent) {
    event.preventDefault();
    if (!newName.trim()) return;
    const group = await api<CircleGroup>("/circle/groups", {
      token: await token(),
      body: { name: newName.trim(), category: "general" },
    });
    setNewName("");
    setCreating(false);
    await loadGroups();
    setActiveId(group.id);
  }

  return (
    <AppShell title="Dada Circle" fullBleed>
      <div className="flex h-[calc(100vh-4rem)] md:h-screen">
        <aside
          className={cn(
            "flex w-full flex-col border-r border-border bg-surface md:w-80",
            activeId ? "hidden md:flex" : "flex",
          )}
        >
          <div className="border-b border-border p-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary">DADA CIRCLE</p>
            <h1 className="mt-1 font-headline text-xl font-semibold">Groups</h1>
            <label className="relative mt-3 block">
              <IconSearch className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-text-muted" />
              <Input
                className="pl-9"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search circles"
                aria-label="Search circles"
              />
            </label>
            <Button className="mt-3 w-full" variant="secondary" onClick={() => setCreating(true)}>
              <IconPlus className="h-4 w-4" />
              New group
            </Button>
          </div>
          {creating ? (
            <form onSubmit={createGroup} className="border-b border-border p-4">
              <Input
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="Group name"
                required
              />
              <div className="mt-2 flex gap-2">
                <Button type="submit">Create</Button>
                <Button type="button" variant="ghost" onClick={() => setCreating(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : null}
          {error ? <p className="px-4 py-2 text-sm text-danger">{error}</p> : null}
          <ul className="flex-1 overflow-y-auto">
            {filtered.map((group) => (
              <li key={group.id}>
                <button
                  type="button"
                  onClick={() => void joinAndOpen(group)}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-surface-soft",
                    activeId === group.id && "bg-surface-tint",
                  )}
                >
                  <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-tint font-semibold text-primary">
                    {group.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold">{group.name}</span>
                      {group.unreadCount > 0 ? (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-on-primary">
                          {group.unreadCount}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-text-muted">
                      {group.lastMessage
                        ? `${group.lastMessage.handle}: ${group.lastMessage.body}`
                        : group.topic || "No messages yet"}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <section
          className={cn(
            "flex min-w-0 flex-1 flex-col bg-surface-soft",
            activeId ? "flex" : "hidden md:flex",
          )}
        >
          {active ? (
            <>
              <header className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3">
                <button
                  type="button"
                  className="md:hidden"
                  onClick={() => setActiveId(null)}
                  aria-label="Back to groups"
                >
                  ←
                </button>
                <div>
                  <p className="font-semibold">{active.name}</p>
                  <p className="text-xs text-text-muted">
                    {active.memberCount} sisters · {active.topic}
                  </p>
                </div>
              </header>
              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.map((message) => (
                  <article
                    key={message.id}
                    className="max-w-xl rounded-2xl border border-border bg-surface p-3 shadow-sm"
                  >
                    <p className="text-xs font-semibold text-primary">{message.handle}</p>
                    <p className="mt-1 text-sm">{message.body}</p>
                    {message.kind === "file" && message.fileUrl ? (
                      message.fileMime?.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fileUrl(message.fileUrl)}
                          alt={message.fileName ?? "Shared image"}
                          className="mt-2 max-h-56 rounded-xl object-cover"
                        />
                      ) : (
                        <a
                          href={fileUrl(message.fileUrl)}
                          className="mt-2 inline-block text-sm font-semibold text-primary"
                          target="_blank"
                          rel="noreferrer"
                        >
                          {message.fileName ?? "Open file"}
                        </a>
                      )
                    ) : null}
                    <div className="mt-2 flex items-center justify-between text-xs text-text-muted">
                      <time>
                        {new Date(message.createdAt).toLocaleTimeString("en-KE", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                      <button
                        type="button"
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-1",
                          message.likedByMe ? "bg-surface-tint text-primary" : "hover:bg-surface-soft",
                        )}
                        onClick={() => void like(message.id)}
                      >
                        <IconHeart className="h-4 w-4" />
                        {message.likeCount || ""}
                      </button>
                    </div>
                  </article>
                ))}
                <div ref={bottomRef} />
              </div>
              <form
                className="flex items-end gap-2 border-t border-border bg-surface p-3"
                onSubmit={(event) => void send(event)}
              >
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void send(event, file);
                    event.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl hover:bg-surface-soft"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Attach file"
                >
                  <IconPaperclip className="h-5 w-5" />
                </button>
                <Input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Message this circle"
                  className="flex-1"
                />
                <Button type="submit" disabled={!draft.trim()}>
                  <IconSend className="h-5 w-5" />
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-text-muted">
              Choose a circle to start chatting.
            </div>
          )}
        </section>
      </div>
      {toast ? (
        <button
          type="button"
          className="fixed right-4 top-20 z-50 max-w-sm rounded-2xl border border-border bg-surface p-4 text-left shadow-lg"
          onClick={() => {
            if (toast.groupId) setActiveId(toast.groupId);
            setToast(null);
          }}
        >
          <p className="text-sm font-semibold">{toast.title}</p>
          <p className="mt-1 text-sm text-text-muted">{toast.body}</p>
        </button>
      ) : null}
    </AppShell>
  );
}
