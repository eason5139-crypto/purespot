import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { serializable } from "./memberPolicyRepository";
import { ApiError } from "./http";
import {
  COMPANION_ITEMS,
  defaultCompanion,
  unlockedCompanion,
  canWear,
  type CompanionState,
  type CompanionSnapshot,
} from "@/lib/companion";
const json = (v: unknown) => v as Prisma.InputJsonValue;
const stateKey = (userId: string) => `COMPANION_STATE:${userId}`;
async function snapshot(
  userId: string,
  client: Prisma.TransactionClient = db,
): Promise<CompanionSnapshot> {
  const [state, balance, checkins, tasks] = await Promise.all([
    client.outboxEvent.findUnique({
      where: { dedupeKey: stateKey(userId) },
      select: { payload: true },
    }),
    client.pointEntry.aggregate({ where: { userId }, _sum: { points: true } }),
    client.pointEntry.count({
      where: { userId, sourceKey: { startsWith: `daily-checkin:${userId}:` } },
    }),
    client.pointEntry.count({
      where: { userId, sourceKey: { startsWith: `task-claim:${userId}:` } },
    }),
  ]);
  const progress = { checkins, tasks };
  return {
    ...((state?.payload as CompanionState | undefined) ?? defaultCompanion()),
    points: Math.max(0, balance._sum.points ?? 0),
    progress,
    unlocked: unlockedCompanion(progress),
  };
}
export const companionSnapshot = (userId: string) => snapshot(userId);
export type CompanionAction = {
  action: "equip" | "purchase";
  itemId: string;
  requestId: string;
};
export async function changeCompanion(userId: string, input: CompanionAction) {
  const item = COMPANION_ITEMS.find((i) => i.id === input.itemId);
  if (!item) throw new ApiError(400, "找不到這件小P收藏");
  return serializable(async (tx) => {
    const receiptKey = `COMPANION_RECEIPT:${userId}:${input.requestId}`;
    const old = await tx.outboxEvent.findUnique({
      where: { dedupeKey: receiptKey },
    });
    if (old) {
      const v = old.payload as unknown as { action: string; itemId: string };
      if (v.action !== input.action || v.itemId !== input.itemId)
        throw new ApiError(409, "這次操作編號已使用，請重新確認");
      return snapshot(userId, tx);
    }
    const current = await snapshot(userId, tx);
    const owned = canWear(item.id, current);
    if (input.action === "purchase" && !owned) {
      if (item.rule !== "points")
        throw new ApiError(400, "完成指定日常，就能解鎖這件收藏");
      if (current.points < item.price)
        throw new ApiError(409, "目前點數不夠，再累積一點就能帶回家");
      await tx.pointEntry.create({
        data: {
          userId,
          sourceKey: `companion-purchase:${userId}:${item.id}`,
          title: `小P收藏・${item.name}`,
          points: -item.price,
        },
      });
      current.owned = [...current.owned, item.id];
    } else if (input.action === "equip" && !owned)
      throw new ApiError(403, "這件收藏還沒解鎖");
    const state: CompanionState = {
      owned: current.owned,
      accessory: item.kind === "accessory" ? item.id : current.accessory,
      pose: item.kind === "pose" ? item.id : current.pose,
    };
    await tx.outboxEvent.upsert({
      where: { dedupeKey: stateKey(userId) },
      create: {
        dedupeKey: stateKey(userId),
        type: "COMPANION_STATE",
        payload: json(state),
        processedAt: new Date(),
      },
      update: { payload: json(state) },
    });
    await tx.outboxEvent.create({
      data: {
        dedupeKey: receiptKey,
        type: "COMPANION_RECEIPT",
        payload: json(input),
        processedAt: new Date(),
      },
    });
    return snapshot(userId, tx);
  });
}
