import { Item } from '#contexts/items/domain/entities/item.entity';

const UUID_LENGTH = 36;

// "Dune" by Frank Herbert becomes dune-frank-herbert-<id>
export function toItemSlug({ id, title, creator }: Pick<Item, 'id' | 'title' | 'creator'>): string {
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
