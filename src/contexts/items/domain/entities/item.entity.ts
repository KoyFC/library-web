export type ItemType = 'book' | 'game';

export type Item = {
  id: string;
  type: ItemType;
  title: string;
  creator: string;
  description: string | null;
  totalCopies: number;
  availableCopies: number;
  createdAt: Date;
  // null while the item is visible
  hiddenAt: Date | null;
  // When the web got it, not part of the API
  fetchedAt: Date;
};
