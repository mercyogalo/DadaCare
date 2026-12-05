import { prisma } from "./prisma.js";

export async function getMainCircle() {
  const existing =
    (await prisma.circleGroup.findFirst({ where: { name: "Dada Circle" } })) ??
    (await prisma.circleGroup.findFirst({ where: { isDefault: true, category: "general" } }));
  if (existing) return existing;

  return prisma.circleGroup.create({
    data: {
      name: "Dada Circle",
      topic: "A shared space for sisters across Kenya",
      category: "general",
      isDefault: true,
    },
  });
}
