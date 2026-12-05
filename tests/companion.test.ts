import { describe, expect, it } from "vitest";
import {
  canWear,
  defaultCompanion,
  unlockedCompanion,
  COMPANION_ITEMS,
} from "@/lib/companion";
describe("小P收藏的解鎖規則", () => {
  it("不把免費解鎖誤當成付費擁有，也不靠客戶端傳入價格", () => {
    const initial = defaultCompanion(),
      unlocked = unlockedCompanion({ checkins: 0, tasks: 0 });
    expect(canWear("star", { ...initial, unlocked })).toBe(false);
    expect(canWear("sit", { ...initial, unlocked })).toBe(true);
    expect(COMPANION_ITEMS.find((i) => i.id === "star")?.price).toBe(80);
  });
  it("第一次簽到取得領巾，第三天才取得伸懶腰姿勢", () => {
    expect(unlockedCompanion({ checkins: 1, tasks: 0 })).toContain("scarf");
    expect(unlockedCompanion({ checkins: 2, tasks: 0 })).not.toContain(
      "stretch",
    );
    expect(unlockedCompanion({ checkins: 3, tasks: 0 })).toContain("stretch");
  });
  it("已領任務會解鎖徽章和姿勢，不會解鎖點數專屬品", () => {
    const list = unlockedCompanion({ checkins: 40, tasks: 2 });
    expect(list).toEqual(expect.arrayContaining(["leaf", "cheer"]));
    expect(list).not.toContain("explorer");
    expect(canWear("explorer", { owned: ["explorer"], unlocked: list })).toBe(
      true,
    );
  });
});
