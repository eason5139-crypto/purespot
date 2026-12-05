import { afterEach, describe, expect, it, vi } from "vitest";
import {
  assertPreviewIsolation,
  previewBlobPrefix,
} from "@/server/previewIsolation";
afterEach(() => vi.unstubAllEnvs());
describe("改版預覽資料隔離", () => {
  it("預覽分支缺少隔離設定時拒絕啟動", () => {
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "feat/purespot-playground-preview");
    vi.stubEnv("PURESPOT_PREVIEW_SCHEMA", "");
    expect(() => assertPreviewIsolation()).toThrow();
  });
  it("預覽不能錯連正式 public 資料表", () => {
    vi.stubEnv(
      "PURESPOT_PREVIEW_SCHEMA",
      "purespot_playground_preview_20261205",
    );
    vi.stubEnv(
      "DATABASE_URL",
      "postgresql://example:example@localhost/db?schema=public",
    );
    expect(() => assertPreviewIsolation()).toThrow();
  });
  it("媒體使用獨立目錄，正式站沿用原位置", () => {
    vi.stubEnv(
      "PURESPOT_PREVIEW_SCHEMA",
      "purespot_playground_preview_20261205",
    );
    vi.stubEnv(
      "DATABASE_URL",
      "postgresql://example:example@localhost/db?schema=purespot_playground_preview_20261205",
    );
    expect(previewBlobPrefix()).toBe("playground-preview-20261205/");
    vi.stubEnv("PURESPOT_PREVIEW_SCHEMA", "");
    vi.stubEnv("VERCEL_GIT_COMMIT_REF", "main");
    expect(previewBlobPrefix()).toBe("");
  });
});
