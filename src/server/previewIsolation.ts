export function assertPreviewIsolation() {
  const schema = process.env.PURESPOT_PREVIEW_SCHEMA;
  if (
    process.env.VERCEL_GIT_COMMIT_REF === "feat/purespot-playground-preview" &&
    !schema
  )
    throw new Error("Preview requires its isolated database");
  if (!schema) return;
  if (
    schema !== "purespot_playground_preview_20261205" ||
    !process.env.DATABASE_URL ||
    new URL(process.env.DATABASE_URL).searchParams.get("schema") !== schema
  )
    throw new Error("Preview database isolation is not configured correctly");
}
export function previewBlobPrefix() {
  assertPreviewIsolation();
  return process.env.PURESPOT_PREVIEW_SCHEMA
    ? "playground-preview-20261205/"
    : "";
}

// A Prisma schema URL scopes ORM queries but does not set raw SQL search_path.
// Only this fixed, validated identifier may be used with Prisma.raw.
export function rateLimitTable() {
  assertPreviewIsolation();
  return process.env.PURESPOT_PREVIEW_SCHEMA
    ? '"purespot_playground_preview_20261205"."OutboxEvent"'
    : '"OutboxEvent"';
}
