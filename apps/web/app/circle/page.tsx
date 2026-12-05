"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { io, type Socket } from "socket.io-client";

import { AppShell } from "@/components/app-shell";
import { NotificationBell } from "@/components/circle-alerts";
import { IconPaperclip, IconSend } from "@/components/icons";
import { useMe } from "@/hooks/use-me";
import { API_URL, api, fileUrl } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { CircleGroup, CircleMessage } from "@/lib/types";

function timeLabel(value: string) {
  return new Date(value).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" });
}

function isImage(mime: string | null) {
  return Boolean(mime?.startsWith("image/"));
}

export default function CirclePage() {
  const { getToken } = useAuth();
  const { me } = useMe();
  const [group, setGroup] = useState<CircleGroup | null>(null);
  const [messages, setMessages] = useState<CircleMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function token() {
    return getToken();
  }

  useEffect(() => {
    const node = scrollerRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    let cancelled = false;
    async function connect() {
      try {
        const room = await api<CircleGroup>("/circle/room", { token: await token() });
        if (cancelled) return;
        setGroup(room);
        const list = await api<CircleMessage[]>(`/circle/groups/${room.id}/messages`, {
          token: await token(),
        });
        if (cancelled) return;
        setMessages(list);
        const auth = await token();
        if (!auth || cancelled) return;
        const socket = io(API_URL, { auth: { token: auth } });
        socketRef.current = socket;
        socket.emit("join-group", room.id);
        socket.on("message", (message: CircleMessage) => {
          if (message.groupId !== room.id) return;
          setMessages((current) =>
            current.some((item) => item.id === message.id) ? current : [...current, message],
          );
        });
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

  async function send(event?: FormEvent) {
    event?.preventDefault();
    if (!group || sending) return;
    if (!draft.trim() && !file) return;
    setSending(true);
    setError("");
    try {
      const form = new FormData();
      if (draft.trim()) form.append("body", draft.trim());
      if (file) form.append("file", file);
      const message = await api<CircleMessage>(`/circle/groups/${group.id}/messages`, {
        token: await token(),
        form,
      });
      setMessages((current) =>
        current.some((item) => item.id === message.id) ? current : [...current, message],
      );
      setDraft("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send that message.");
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  }

  return (
    <AppShell title="Dada Circle" fullBleed>
      <div className="flex h-[calc(100dvh-4rem)] flex-col lg:h-screen">
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Dada Circle</p>
            <h1 className="truncate font-headline text-xl font-semibold">Your sisters are here</h1>
            <p className="truncate text-sm text-text-muted">
              {group?.memberCount ? `${group.memberCount} sisters in this chat` : "Share texts, images, and files"}
            </p>
          </div>
          <NotificationBell showLabel />
        </header>

        <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto bg-surface-soft px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {messages.map((message) => {
              const mine = message.authorId === me?.id;
              return (
                <article
                  key={message.id}
                  className={cn("flex", mine ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[70%]",
                      mine
                        ? "rounded-br-md bg-primary text-on-primary"
                        : "rounded-bl-md border border-border bg-surface text-text",
                    )}
                  >
                    {!mine ? (
                      <p className="mb-1 text-xs font-semibold text-primary">
                        {message.handle.replace(/^@/, "")}
                      </p>
                    ) : null}
                    {message.kind === "file" && message.fileUrl && isImage(message.fileMime) ? (
                      // Uploaded chat images are user-generated and served from the API.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={fileUrl(message.fileUrl)}
                        alt={message.fileName ?? "Shared image"}
                        className="mb-2 max-h-64 w-full rounded-lg object-cover"
                      />
                    ) : null}
                    {message.kind === "file" && message.fileUrl && !isImage(message.fileMime) ? (
                      <a
                        href={fileUrl(message.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(
                          "mb-2 block text-sm underline",
                          mine ? "text-on-primary" : "text-primary",
                        )}
                      >
                        {message.fileName ?? "Open file"}
                      </a>
                    ) : null}
                    {message.body && message.body !== message.fileName ? (
                      <p className="whitespace-pre-wrap text-sm leading-6">{message.body}</p>
                    ) : null}
                    <p className={cn("mt-1 text-right text-[11px]", mine ? "text-on-primary/80" : "text-text-muted")}>
                      {timeLabel(message.createdAt)}
                    </p>
                  </div>
                </article>
              );
            })}
            {messages.length === 0 ? (
              <p className="py-16 text-center text-sm text-text-muted">
                No messages yet. Say hello to your sisters.
              </p>
            ) : null}
          </div>
        </div>

        <form
          onSubmit={(event) => void send(event)}
          className="border-t border-border bg-surface px-4 py-3 sm:px-6"
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            {file ? (
              <div className="flex items-center justify-between rounded-lg border border-border bg-surface-soft px-3 py-2 text-sm">
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  className="text-sm font-semibold text-primary"
                  onClick={() => {
                    setFile(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                >
                  Remove
                </button>
              </div>
            ) : null}
            <div className="flex items-end gap-2">
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                accept="image/*,.pdf,.doc,.docx,.txt,.xls,.xlsx"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border"
                onClick={() => fileRef.current?.click()}
                aria-label="Attach a photo or file"
              >
                <IconPaperclip className="h-5 w-5" />
              </button>
              <textarea
                rows={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Write a message"
                className="max-h-32 min-h-11 flex-1 resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={sending || (!draft.trim() && !file)}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary disabled:opacity-50"
                aria-label="Send message"
              >
                <IconSend className="h-5 w-5" />
              </button>
            </div>
            {error ? <p className="text-sm text-danger">{error}</p> : null}
          </div>
        </form>
      </div>
    </AppShell>
  );
}
