export type Me = {
  id: string;
  clerkId: string;
  handle: string;
  city: string;
  conditionTags: string[];
  trustedContactPhone: string | null;
  onboardedAt: string | null;
};

export type BodyLog = {
  id: string;
  transcript: string;
  painScore: number;
  painLocations: string[];
  physicalSymptoms: string[];
  emotionalState: string;
  medicationsAndRelief: string | null;
  gentleBodyInsight: string;
  language: string;
  createdAt: string;
};

export type CircleGroup = {
  id: string;
  name: string;
  topic: string | null;
  category: string;
  isDefault?: boolean;
  joined: boolean;
  memberCount: number;
  unreadCount: number;
  lastMessage: { body: string; createdAt: string; handle: string } | null;
};

export type CircleMessage = {
  id: string;
  groupId: string;
  body: string;
  kind: "text" | "file";
  fileUrl: string | null;
  fileName: string | null;
  fileMime: string | null;
  createdAt: string;
  authorId: string;
  handle: string;
  likeCount: number;
  likedByMe: boolean;
};

export type CircleNotification = {
  id: string;
  kind: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  groupId: string | null;
  messageId: string | null;
};

export type CompanionRequest = {
  id: string;
  hospital: string;
  city: string;
  meetLocation: string;
  windowStart: string;
  windowEnd: string;
  supportType: string;
  note: string | null;
  status: string;
  requesterHandle: string;
};

export type CareResource = {
  id: string;
  name: string;
  category: string;
  city: string;
  acceptsSha: boolean;
  notes: string | null;
};

export type ShareReport = {
  id: string;
  shareToken: string;
  summary: string;
  expiresAt: string;
};
