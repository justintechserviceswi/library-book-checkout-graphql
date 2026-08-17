import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

import { typeDefs } from './schema.js';
import { resolvers } from './resolvers/index.js';
import { createSeededDatastore } from './datastore/seed.js';
import type { Context } from './types.js';

const datastore = createSeededDatastore();

const server = new ApolloServer<Context>({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  context: async () => ({ datastore }),
  listen: { port: 4000 },
});

console.log(`Library checkout server ready at: ${url}`);
