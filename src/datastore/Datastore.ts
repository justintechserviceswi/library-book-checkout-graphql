import type { BookRecord, PersonRecord } from '../types.js';

export interface Datastore {
  listBooks(): BookRecord[];
  findBook(id: string): BookRecord | undefined;
  findPerson(id: string): PersonRecord | undefined;
  saveBook(book: BookRecord): BookRecord;
}

export interface SeedData {
  books?: BookRecord[];
  people?: PersonRecord[];
}

export class InMemoryDatastore implements Datastore {
  private readonly books = new Map<string, BookRecord>();
  private readonly people = new Map<string, PersonRecord>();

  constructor(seed: SeedData = {}) {
    for (const person of seed.people ?? []) {
      this.people.set(person.id, person);
    }
    for (const book of seed.books ?? []) {
      this.books.set(book.id, book);
    }
  }

  listBooks(): BookRecord[] {
    return [...this.books.values()];
  }

  findBook(id: string): BookRecord | undefined {
    return this.books.get(id);
  }

  findPerson(id: string): PersonRecord | undefined {
    return this.people.get(id);
  }

  saveBook(book: BookRecord): BookRecord {
    this.books.set(book.id, book);
    return book;
  }
}
