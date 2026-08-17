import { GraphQLError } from 'graphql';

export function notFound(entity: 'Book' | 'Person', id: string): GraphQLError {
  return new GraphQLError(`${entity} with id "${id}" was not found.`, {
    extensions: { code: 'NOT_FOUND' },
  });
}

export function alreadyCheckedOut(bookId: string): GraphQLError {
  return new GraphQLError(`Book "${bookId}" is already checked out.`, {
    extensions: { code: 'ALREADY_CHECKED_OUT' },
  });
}

export function notCheckedOut(bookId: string): GraphQLError {
  return new GraphQLError(`Book "${bookId}" is not currently checked out.`, {
    extensions: { code: 'NOT_CHECKED_OUT' },
  });
}
