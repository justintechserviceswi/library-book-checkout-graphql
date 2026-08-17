import { InMemoryDatastore } from './Datastore.js';
import type { BookRecord, PersonRecord } from '../types.js';

export const seedPeople: PersonRecord[] = [
  {
    id: 'person-1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    emailAddress: 'ada.lovelace@example.com',
    phoneNumber: '+1-202-555-0100',
  },
  {
    id: 'person-2',
    firstName: 'Alan',
    lastName: 'Turing',
    emailAddress: 'alan.turing@example.com',
  },
  {
    id: 'person-3',
    firstName: 'Grace',
    lastName: 'Hopper',
    emailAddress: 'grace.hopper@example.com',
    phoneNumber: '+1-202-555-0102',
  },
];

export const seedBooks: BookRecord[] = [
  {
    id: 'book-1',
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    checkedOutById: 'person-1',
  },
  { id: 'book-2', title: 'Clean Code', author: 'Robert C. Martin' },
  { id: 'book-3', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen' },
  {
    id: 'book-4',
    title: 'The Mythical Man-Month',
    author: 'Frederick P. Brooks Jr.',
    checkedOutById: 'person-3',
  },
  { id: 'book-5', title: 'Refactoring', author: 'Martin Fowler' },
];

export function createSeededDatastore(): InMemoryDatastore {
  return new InMemoryDatastore({
    people: seedPeople.map((person) => ({ ...person })),
    books: seedBooks.map((book) => ({ ...book })),
  });
}
