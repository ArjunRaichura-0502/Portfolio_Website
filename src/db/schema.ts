import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  displayName: text('display_name').notNull(),
  authProvider: text('auth_provider').notNull(),
  photoUrl: text('photo_url'),
  emailVerified: boolean('email_verified').notNull().default(false),
  lastLoginAt: timestamp('last_login_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const personalProfiles = pgTable('personal_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  dateOfBirth: text('date_of_birth'),
  phone: text('phone'),
  organization: text('organization'),
  roleTitle: text('role_title'),
  hometown: text('hometown'),
  locationAddress: text('location_address'),
  locationCity: text('location_city'),
  locationRegion: text('location_region'),
  locationCountry: text('location_country'),
  locationLat: doublePrecision('location_lat'),
  locationLng: doublePrecision('location_lng'),
  locationPlaceId: text('location_place_id'),
  avatarPreset: text('avatar_preset'),
  avatarBg: text('avatar_bg'),
  avatarIcon: text('avatar_icon'),
  bio: text('bio'),
  sharingConsent: boolean('sharing_consent').notNull().default(false),
  sharingConsentAt: timestamp('sharing_consent_at'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const userLocations = pgTable('user_locations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  accuracyMeters: doublePrecision('accuracy_meters'),
  formattedAddress: text('formatted_address').notNull(),
  city: text('city'),
  region: text('region'),
  country: text('country'),
  placeId: text('place_id'),
  captureMethod: text('capture_method').notNull(),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(personalProfiles, {
    fields: [users.id],
    references: [personalProfiles.userId],
  }),
  locations: many(userLocations),
  contactMessages: many(contactMessages),
}));

export const personalProfilesRelations = relations(personalProfiles, ({ one }) => ({
  user: one(users, {
    fields: [personalProfiles.userId],
    references: [users.id],
  }),
}));

export const userLocationsRelations = relations(userLocations, ({ one }) => ({
  user: one(users, {
    fields: [userLocations.userId],
    references: [users.id],
  }),
}));

export const contactMessagesRelations = relations(contactMessages, ({ one }) => ({
  user: one(users, {
    fields: [contactMessages.userId],
    references: [users.id],
  }),
}));
