export const ALLOWED_EMAILS = [
  "shankarvallu2005@gmail.com",
  "sonach7777777@gmail.com",
] as const;

export type AllowedEmail = (typeof ALLOWED_EMAILS)[number];

export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ALLOWED_EMAILS.map((e) => e.toLowerCase()).includes(email.toLowerCase());
}
