import { getItemId, toItemSlug } from './item-slug';

describe('item slug', () => {
  const id = '3f9a1c2b-7d4e-4a10-9b2c-5e8f1a0d6c33';

  it('has readable words and the id can be read back', () => {
    const slug = toItemSlug({ id, title: '¿El Señor: Anillos?', creator: 'J.R.R. Tolkien' });

    expect(slug).toBe(`el-senor-anillos-j-r-r-tolkien-${id}`);
    expect(getItemId(slug)).toBe(id);
  });

  it('is only the id when there are no latin letters or numbers', () => {
    expect(toItemSlug({ id, title: '雪国', creator: '川端康成' })).toBe(id);
  });
});
