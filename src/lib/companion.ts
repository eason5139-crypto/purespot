export const COMPANION_ITEMS = [
  {
    id: "plain",
    name: "原本的我",
    kind: "accessory",
    price: 0,
    rule: "always",
    description: "小P最自在的樣子。",
  },
  {
    id: "scarf",
    name: "日常藍領巾",
    kind: "accessory",
    price: 0,
    rule: "checkin",
    description: "完成一次會員簽到。",
  },
  {
    id: "leaf",
    name: "小小葉子徽章",
    kind: "accessory",
    price: 0,
    rule: "task",
    description: "領取一次任務獎勵。",
  },
  {
    id: "star",
    name: "星星胸針",
    kind: "accessory",
    price: 80,
    rule: "points",
    description: "留住今天的小小好運。",
  },
  {
    id: "ribbon",
    name: "陶土蝴蝶結",
    kind: "accessory",
    price: 120,
    rule: "points",
    description: "給認真生活的小P。",
  },
  {
    id: "explorer",
    name: "探險小帽",
    kind: "accessory",
    price: 180,
    rule: "points",
    description: "準備好，一起去探索。",
  },
  {
    id: "sit",
    name: "自在坐著",
    kind: "pose",
    price: 0,
    rule: "always",
    description: "坐下來，慢慢挑。",
  },
  {
    id: "stretch",
    name: "伸個懶腰",
    kind: "pose",
    price: 0,
    rule: "three_checkins",
    description: "累積三天簽到。",
  },
  {
    id: "cheer",
    name: "開心招呼",
    kind: "pose",
    price: 0,
    rule: "task",
    description: "領取一次任務獎勵。",
  },
] as const;
export type CompanionItem = (typeof COMPANION_ITEMS)[number];
export type CompanionState = {
  owned: string[];
  accessory: string;
  pose: string;
};
export type CompanionProgress = { checkins: number; tasks: number };
export type CompanionSnapshot = CompanionState & {
  points: number;
  progress: CompanionProgress;
  unlocked: string[];
};
export const defaultCompanion = (): CompanionState => ({
  owned: ["plain", "sit"],
  accessory: "plain",
  pose: "sit",
});
export function unlockedCompanion(progress: CompanionProgress): string[] {
  return COMPANION_ITEMS.filter(
    (i) =>
      i.rule === "always" ||
      (i.rule === "checkin" && progress.checkins >= 1) ||
      (i.rule === "three_checkins" && progress.checkins >= 3) ||
      (i.rule === "task" && progress.tasks >= 1),
  ).map((i) => i.id);
}
export function canWear(
  itemId: string,
  snapshot: Pick<CompanionSnapshot, "owned" | "unlocked">,
) {
  return snapshot.owned.includes(itemId) || snapshot.unlocked.includes(itemId);
}
