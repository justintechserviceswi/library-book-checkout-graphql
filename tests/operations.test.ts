import { describe, expect, it, vi } from 'vitest';
import { ApolloServer } from '@apollo/server';

import { typeDefs } from '../src/schema.js';
import { resolvers } from '../src/resolvers/index.js';
import { createSeededDatastore } from '../src/datastore/seed.js';
import type { Context } from '../src/types.js';

interface SingleResult {
  data?: Record<string, any> | null;
  errors?: readonly { message: string; extensions?: Record<string, any> }[];
}

function buildServer() {
  const datastore = createSeededDatastore();
  const server = new ApolloServer<Context>({ typeDefs, resolvers });
  return { server, datastore };
}

async function run(
  server: ApolloServer<Context>,
  datastore: Context['datastore'],
  query: string,
  variables?: Record<string, unknown>,
): Promise<SingleResult> {
  const response = await server.executeOperation(
    { query, variables },
    { contextValue: { datastore } },
  );

  if (response.body.kind !== 'single') {
    throw new Error('Expected a single result');
  }
  return response.body.singleResult as SingleResult;
}

describe('library checkout API', () => {
  it('lists all books without loading any person data', async () => {
    const { server, datastore } = buildServer();
    const findPerson = vi.spyOn(datastore, 'findPerson');

    const result = await run(
      server,
      datastore,
      `query { getAllBooks { id title author isCheckedOut } }`,
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.getAllBooks).toHaveLength(5);
    expect(findPerson).not.toHaveBeenCalled();
  });

  it('returns a checked-out book with the borrower contact info', async () => {
    const { server, datastore } = buildServer();

    const result = await run(
      server,
      datastore,
      `query GetBook($bookId: ID!) {
         getBookForId(bookId: $bookId) {
           title
           isCheckedOut
           checkedOutBy { firstName lastName emailAddress phoneNumber }
         }
       }`,
      { bookId: 'book-1' },
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.getBookForId).toMatchObject({
      title: 'The Pragmatic Programmer',
      isCheckedOut: true,
      checkedOutBy: {
        firstName: 'Ada',
        lastName: 'Lovelace',
        emailAddress: 'ada.lovelace@example.com',
        phoneNumber: '+1-202-555-0100',
      },
    });
  });

  it('checks out and returns a book', async () => {
    const { server, datastore } = buildServer();

    const checkout = await run(
      server,
      datastore,
      `mutation Checkout($bookId: ID!, $personId: ID!) {
         checkOutBook(bookId: $bookId, personId: $personId) {
           isCheckedOut
           checkedOutBy { firstName lastName }
         }
       }`,
      { bookId: 'book-2', personId: 'person-2' },
    );

    expect(checkout.errors).toBeUndefined();
    expect(checkout.data?.checkOutBook).toMatchObject({
      isCheckedOut: true,
      checkedOutBy: { firstName: 'Alan', lastName: 'Turing' },
    });

    const returned = await run(
      server,
      datastore,
      `mutation Return($bookId: ID!) {
         returnBook(bookId: $bookId) { isCheckedOut checkedOutBy { id } }
       }`,
      { bookId: 'book-2' },
    );

    expect(returned.errors).toBeUndefined();
    expect(returned.data?.returnBook).toMatchObject({
      isCheckedOut: false,
      checkedOutBy: null,
    });
  });

  it('returns NOT_FOUND for an unknown book', async () => {
    const { server, datastore } = buildServer();
    const result = await run(
      server,
      datastore,
      `query { getBookForId(bookId: "nope") { id } }`,
    );
    expect(result.errors?.[0]?.extensions?.code).toBe('NOT_FOUND');
  });

  it('returns ALREADY_CHECKED_OUT when the book is taken', async () => {
    const { server, datastore } = buildServer();
    const result = await run(
      server,
      datastore,
      `mutation { checkOutBook(bookId: "book-1", personId: "person-2") { id } }`,
    );
    expect(result.errors?.[0]?.extensions?.code).toBe('ALREADY_CHECKED_OUT');
  });

  it('returns NOT_FOUND when the person does not exist', async () => {
    const { server, datastore } = buildServer();
    const result = await run(
      server,
      datastore,
      `mutation { checkOutBook(bookId: "book-2", personId: "ghost") { id } }`,
    );
    expect(result.errors?.[0]?.extensions?.code).toBe('NOT_FOUND');
  });

  it('returns NOT_CHECKED_OUT when returning an available book', async () => {
    const { server, datastore } = buildServer();
    const result = await run(
      server,
      datastore,
      `mutation { returnBook(bookId: "book-2") { id } }`,
    );
    expect(result.errors?.[0]?.extensions?.code).toBe('NOT_CHECKED_OUT');
  });
});
