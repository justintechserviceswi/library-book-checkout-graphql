import type { BookRecord, Context } from '../types.js';
import { alreadyCheckedOut, notCheckedOut, notFound } from '../errors.js';

export const Mutation = {
  checkOutBook(
    _parent: unknown,
    args: { bookId: string; personId: string },
    ctx: Context,
  ): BookRecord {
    const book = ctx.datastore.findBook(args.bookId);
    if (!book) {
      throw notFound('Book', args.bookId);
    }

    const person = ctx.datastore.findPerson(args.personId);
    if (!person) {
      throw notFound('Person', args.personId);
    }

    if (book.checkedOutById) {
      throw alreadyCheckedOut(args.bookId);
    }

    book.checkedOutById = args.personId;
    return ctx.datastore.saveBook(book);
  },

  returnBook(_parent: unknown, args: { bookId: string }, ctx: Context): BookRecord {
    const book = ctx.datastore.findBook(args.bookId);
    if (!book) {
      throw notFound('Book', args.bookId);
    }

    if (!book.checkedOutById) {
      throw notCheckedOut(args.bookId);
    }

    book.checkedOutById = undefined;
    return ctx.datastore.saveBook(book);
  },
};
