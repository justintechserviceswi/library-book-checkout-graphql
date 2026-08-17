# Library Checkout Server

A GraphQL API for a library's book checkout system, built with Apollo Server and TypeScript. Data is kept in memory so it runs with no external setup.

## Requirements

Node.js 20 or newer.

## Setup

```bash
npm install
```

## Running

```bash
npm run dev
```

This starts the server on http://localhost:4000. Open that address in a browser to use Apollo Sandbox and try the queries below.

Other scripts:

- `npm run build` compiles TypeScript to `dist/`
- `npm start` runs the compiled server from `dist/`
- `npm test` runs the test suite
- `npm run typecheck` type-checks without emitting

## Schema

```graphql
type Book {
  id: ID!
  title: String!
  author: String!
  isCheckedOut: Boolean!
  checkedOutBy: Person
}

type Person {
  id: ID!
  firstName: String!
  lastName: String!
  emailAddress: String!
  phoneNumber: String
}

type Query {
  getAllBooks: [Book!]!
  getBookForId(bookId: ID!): Book!
}

type Mutation {
  checkOutBook(bookId: ID!, personId: ID!): Book!
  returnBook(bookId: ID!): Book!
}
```

## Example queries

All books (no person data is loaded):

```graphql
query {
  getAllBooks {
    id
    title
    author
    isCheckedOut
  }
}
```

A checked-out book with the borrower's contact info:

```graphql
query {
  getBookForId(bookId: "book-1") {
    title
    isCheckedOut
    checkedOutBy {
      firstName
      lastName
      emailAddress
      phoneNumber
    }
  }
}
```

Check a book out, then return it:

```graphql
mutation {
  checkOutBook(bookId: "book-2", personId: "person-2") {
    title
    isCheckedOut
    checkedOutBy { firstName lastName }
  }
}
```

```graphql
mutation {
  returnBook(bookId: "book-2") {
    title
    isCheckedOut
  }
}
```

## Implementation notes

`checkedOutBy` is a field resolver, so a person is only loaded when a query actually selects it. That is how `getAllBooks` returns without reading any person data, while `getBookForId` can still include full borrower details.

`isCheckedOut` is derived from whether a book has a `checkedOutById`, so the boolean and the relationship stay consistent.

Mutations validate their input and return errors with the codes `NOT_FOUND`, `ALREADY_CHECKED_OUT`, and `NOT_CHECKED_OUT`.

The datastore is a small in-memory implementation behind an interface (`src/datastore/Datastore.ts`), seeded from `src/datastore/seed.ts`. It resets each time the server restarts.
