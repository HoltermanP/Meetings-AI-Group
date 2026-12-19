/** Prefix voor automatisch gegenereerde titels (datum/tijd). */
export const AUTO_TITLE_PREFIX = "Opname ";

export function formatFallbackMeetingTitle(date = new Date()): string {
  const formatted = date.toLocaleString("nl-NL", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${AUTO_TITLE_PREFIX}${formatted}`;
}

/** Titels die na transcriptie door AI vervangen mogen worden. */
export function isProvisionalMeetingTitle(title: string): boolean {
  const t = title.trim();
  if (!t || t === "Naamloze meeting" || t === "Untitled Meeting") return true;
  return t.startsWith(AUTO_TITLE_PREFIX);
}
