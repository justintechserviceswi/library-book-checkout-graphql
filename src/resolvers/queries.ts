import type { BookRecord, Context } from '../types.js';
import { notFound } from '../errors.js';

export const Query = {
  getAllBooks(_parent: unknown, _args: unknown, ctx: Context): BookRecord[] {
    return ctx.datastore.listBooks();
  },

  getBookForId(_parent: unknown, args: { bookId: string }, ctx: Context): BookRecord {
    const book = ctx.datastore.findBook(args.bookId);
    if (!book) {
      throw notFound('Book', args.bookId);
    }
    return book;
  },
};
