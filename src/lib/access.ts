/**
 * Wie mag de app gebruiken? Ingesteld via ALLOWED_EMAILS (komma-gescheiden).
 * Een item dat met "@" begint staat een heel domein toe, bijv. "@ai-group.nl".
 *
 * Niet ingesteld: lokaal iedereen toestaan, op Vercel niemand (veilige standaard).
 */
export function isEmailAllowed(email: string | null | undefined): boolean {
  if (!email) return false;
  const raw = process.env.ALLOWED_EMAILS?.trim();
  if (!raw) return !process.env.VERCEL;

  const address = email.trim().toLowerCase();
  const domain = address.slice(address.lastIndexOf("@"));
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((entry) => (entry.startsWith("@") ? entry === domain : entry === address));
}
