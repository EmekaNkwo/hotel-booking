import { GuestProfile } from './guest.model';

/** Up to two initials for a guest's avatar, from the backend's own name
 * fields (falling back to the email/phone's first character). Display only. */
export function guestInitials(guest: GuestProfile): string {
  const name = guest.name as { given_name?: string; family_name?: string; display_name?: string };
  const fromParts = `${name.given_name?.charAt(0) ?? ''}${name.family_name?.charAt(0) ?? ''}`;
  if (fromParts) {
    return fromParts.toUpperCase();
  }
  const words = (name.display_name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    return words.slice(0, 2).map((w) => w.charAt(0)).join('').toUpperCase();
  }
  return (guest.primary_email ?? guest.primary_phone ?? '?').charAt(0).toUpperCase();
}
