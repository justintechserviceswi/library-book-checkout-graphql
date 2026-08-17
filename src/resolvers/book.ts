import type { BookRecord, Context, PersonRecord } from '../types.js';

export const Book = {
  isCheckedOut(book: BookRecord): boolean {
    return Boolean(book.checkedOutById);
  },

  // Only runs when a query selects this field, so getAllBooks never loads people.
  checkedOutBy(book: BookRecord, _args: unknown, ctx: Context): PersonRecord | null {
    if (!book.checkedOutById) {
      return null;
    }
    return ctx.datastore.findPerson(book.checkedOutById) ?? null;
  },
};
