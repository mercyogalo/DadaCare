import { verifyToken } from "@clerk/express";
import type { Server as HttpServer } from "http";
import { Server } from "socket.io";

import { env } from "../config/env.js";
import { prisma } from "./prisma.js";
import { ensureUser } from "./users.js";

export let io: Server | null = null;

export function attachSocket(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.WEB_ORIGIN,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token as string | undefined;
      if (!token || !env.CLERK_SECRET_KEY) {
        next(new Error("unauthorized"));
        return;
      }
      const payload = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
      const clerkId = payload.sub;
      if (!clerkId) {
        next(new Error("unauthorized"));
        return;
      }
      const user = await ensureUser(clerkId);
      socket.data.clerkId = clerkId;
      socket.data.userId = user.id;
      const memberships = await prisma.circleMember.findMany({
        where: { userId: user.id },
        select: { groupId: true },
      });
      for (const membership of memberships) {
        socket.join(`group:${membership.groupId}`);
      }
      socket.join(`user:${user.id}`);
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("join-group", (groupId: string) => {
      if (typeof groupId === "string") socket.join(`group:${groupId}`);
    });
    socket.on("leave-group", (groupId: string) => {
      if (typeof groupId === "string") socket.leave(`group:${groupId}`);
    });
  });

  return io;
}

export function emitToGroup(groupId: string, event: string, payload: unknown) {
  io?.to(`group:${groupId}`).emit(event, payload);
}

export function emitToUser(userId: string, event: string, payload: unknown) {
  io?.to(`user:${userId}`).emit(event, payload);
}
