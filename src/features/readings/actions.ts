"use server";

import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const CreateReadingSchema = z.object({
  title: z.string().min(1, "Title is required"),
  author: z.string().optional(),
  type: z.string().default("BOOK"),
  url: z.string().optional(),
  totalPages: z.number().optional(),
  currentPage: z.number().optional(),
  currentChapter: z.string().optional(),
  resumePoint: z.string().optional(),
});

const UpdateReadingSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required").optional(),
  author: z.string().optional().nullable(),
  type: z.string().optional(),
  url: z.string().optional().nullable(),
  currentPage: z.number().optional().nullable(),
  totalPages: z.number().optional().nullable(),
  currentChapter: z.string().optional().nullable(),
  resumePoint: z.string().optional().nullable(),
  progressNotes: z.string().optional().nullable(),
  status: z.string().optional(),
});

export async function createReadingItemAction(data: z.infer<typeof CreateReadingSchema>) {
  const user = await requireUser();
  const parsed = CreateReadingSchema.parse(data);

  const item = await prisma.readingItem.create({
    data: {
      userId: user.id,
      title: parsed.title,
      author: parsed.author || null,
      type: parsed.type,
      url: parsed.url || null,
      totalPages: parsed.totalPages || null,
      currentPage: parsed.currentPage || 0,
      currentChapter: parsed.currentChapter || null,
      resumePoint: parsed.resumePoint || null,
      status: "IN_PROGRESS",
      lastRead: new Date(),
    },
  });

  revalidatePath("/");
  revalidatePath("/readings");
  return item;
}

export async function updateReadingItemAction(data: z.infer<typeof UpdateReadingSchema>) {
  const user = await requireUser();
  const parsed = UpdateReadingSchema.parse(data);

  const item = await prisma.readingItem.findUnique({
    where: { id: parsed.id, userId: user.id },
  });

  if (!item) throw new Error("Reading item not found");

  const updated = await prisma.readingItem.update({
    where: { id: parsed.id },
    data: {
      title: parsed.title !== undefined ? parsed.title : item.title,
      author: parsed.author !== undefined ? parsed.author : item.author,
      type: parsed.type !== undefined ? parsed.type : item.type,
      url: parsed.url !== undefined ? parsed.url : item.url,
      currentPage: parsed.currentPage !== undefined ? (parsed.currentPage ?? 0) : item.currentPage,
      totalPages: parsed.totalPages !== undefined ? parsed.totalPages : item.totalPages,
      currentChapter: parsed.currentChapter !== undefined ? parsed.currentChapter : item.currentChapter,
      resumePoint: parsed.resumePoint !== undefined ? parsed.resumePoint : item.resumePoint,
      progressNotes: parsed.progressNotes !== undefined ? parsed.progressNotes : item.progressNotes,
      status: parsed.status || item.status,
      lastRead: new Date(),
    },
  });

  revalidatePath("/");
  revalidatePath("/readings");
  return updated;
}

export async function updateReadingProgressAction(data: z.infer<typeof UpdateReadingSchema>) {
  return updateReadingItemAction(data);
}

export async function deleteReadingItemAction(id: string) {
  const user = await requireUser();

  await prisma.readingItem.delete({
    where: { id, userId: user.id },
  });

  revalidatePath("/");
  revalidatePath("/readings");
}
