const UUID_LENGTH = 36;

// "Dune" by Frank Herbert becomes dune-frank-herbert-<id>
export function toItemSlug(item: { id: string; title: string; creator?: string }): string {
  const { id, title, creator = '' } = item;
  const words = `${title} ${creator}`
    // Splits "é" into "e" and its accent, so the accent can be removed
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/);
  return [...words, id].filter(Boolean).join('-');
}

// Only the id is used to find the item, the words are for people
export function getItemId(slug: string): string {
  return slug.slice(-UUID_LENGTH);
}
