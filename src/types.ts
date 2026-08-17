import type { Datastore } from './datastore/Datastore.js';

export interface BookRecord {
  id: string;
  title: string;
  author: string;
  checkedOutById?: string;
}

export interface PersonRecord {
  id: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phoneNumber?: string;
}

export interface Context {
  datastore: Datastore;
}
