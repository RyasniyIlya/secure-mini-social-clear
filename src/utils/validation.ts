export const SECURITY_LIMITS = {
  postContentMax: 600,
  commentTextMax: 300,
  imageCaptionMax: 160,
  pollQuestionMax: 180,
  pollOptionMax: 80,
  pollOptionsMax: 6,
} as const;

export function cleanSingleLineText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function cleanMultiLineText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

export function isSafeImageUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());

    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function parsePollOptions(value: string): string[] {
  return value
    .split("\n")
    .map((option) => cleanSingleLineText(option, SECURITY_LIMITS.pollOptionMax))
    .filter(Boolean)
    .slice(0, SECURITY_LIMITS.pollOptionsMax);
}
