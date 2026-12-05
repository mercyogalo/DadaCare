import type { CareCategory, CircleCategory } from "@prisma/client";

import { prisma } from "./prisma.js";
import { logger } from "./logger.js";

const DEFAULT_GROUPS: { name: string; topic: string; category: CircleCategory }[] = [
  {
    name: "Dada Circle",
    topic: "A shared space for sisters across Kenya",
    category: "general",
  },
  {
    name: "Endometriosis Circle",
    topic: "Sisters living with endometriosis",
    category: "endometriosis",
  },
  { name: "PCOS Circle", topic: "Cycles, hormones, and PCOS days", category: "pcos" },
  { name: "Fibroids Circle", topic: "Bleeding, pressure, and fibroids", category: "fibroids" },
  {
    name: "Adenomyosis Circle",
    topic: "Heavy, painful periods and adenomyosis",
    category: "adenomyosis",
  },
  {
    name: "Siku Ngumu",
    topic: "Hard-pain days. Short words of strength only.",
    category: "siku_ngumu",
  },
];

const CARE_RESOURCES: {
  name: string;
  category: CareCategory;
  city: string;
  acceptsSha: boolean;
  notes: string;
}[] = [
  {
    name: "EndoSisters East Africa Foundation",
    category: "advocacy",
    city: "Nairobi",
    acceptsSha: false,
    notes: "Peer support and advocacy for endometriosis.",
  },
  {
    name: "Njambi Koikai Endometriosis Foundation",
    category: "advocacy",
    city: "Nairobi",
    acceptsSha: false,
    notes: "Awareness and patient education.",
  },
  {
    name: "Kenyatta National Hospital — Gynaecology",
    category: "clinic",
    city: "Nairobi",
    acceptsSha: true,
    notes: "Public specialist clinics. Lobby meetups only.",
  },
  {
    name: "Aga Khan University Hospital — Women’s Health",
    category: "clinic",
    city: "Nairobi",
    acceptsSha: false,
    notes: "Specialist gynaecology and imaging.",
  },
  {
    name: "Jaramogi Oginga Odinga Teaching Hospital",
    category: "clinic",
    city: "Kisumu",
    acceptsSha: true,
    notes: "Public referral hospital. Lobby meetups only.",
  },
];

export async function ensureDefaults() {
  for (const group of DEFAULT_GROUPS) {
    const existing = await prisma.circleGroup.findFirst({
      where: { name: group.name, isDefault: true },
    });
    if (!existing) {
      await prisma.circleGroup.create({ data: { ...group, isDefault: true } });
    }
  }

  for (const resource of CARE_RESOURCES) {
    const existing = await prisma.careResource.findFirst({ where: { name: resource.name } });
    if (!existing) {
      await prisma.careResource.create({ data: resource });
    }
  }

  logger.info("default groups and care resources ready");
}
