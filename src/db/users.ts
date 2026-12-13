import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  contactMessages,
  personalProfiles,
  userLocations,
  users,
} from './schema.ts';

export interface UpsertUserInput {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  authProvider: string;
  photoUrl?: string | null;
  emailVerified: boolean;
}

export interface UpsertPersonalProfileInput {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string | null;
  phone?: string | null;
  organization?: string | null;
  roleTitle?: string | null;
  hometown?: string | null;
  locationAddress?: string | null;
  locationCity?: string | null;
  locationRegion?: string | null;
  locationCountry?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  locationPlaceId?: string | null;
  avatarPreset?: string | null;
  avatarBg?: string | null;
  avatarIcon?: string | null;
  bio?: string | null;
  sharingConsent?: boolean;
}

export interface SaveLocationInput {
  latitude: number;
  longitude: number;
  accuracyMeters?: number | null;
  formattedAddress: string;
  city?: string | null;
  region?: string | null;
  country?: string | null;
  placeId?: string | null;
  captureMethod: 'browser_gps' | 'map_pin' | 'address_search';
  note?: string | null;
}

export interface SaveContactInput {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export async function upsertUser(input: UpsertUserInput) {
  try {
    const [row] = await db
      .insert(users)
      .values({
        uid: input.uid,
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        displayName: input.displayName,
        authProvider: input.authProvider,
        photoUrl: input.photoUrl ?? null,
        emailVerified: input.emailVerified,
        lastLoginAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          displayName: input.displayName,
          authProvider: input.authProvider,
          photoUrl: input.photoUrl ?? null,
          emailVerified: input.emailVerified,
          lastLoginAt: new Date(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to save account record.', { cause: error });
  }
}

export async function getUserWithProfile(uid: string) {
  try {
    const [userRow] = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (!userRow) {
      return null;
    }

    const [profileRow] = await db
      .select()
      .from(personalProfiles)
      .where(eq(personalProfiles.userId, userRow.id))
      .limit(1);

    return {
      user: userRow,
      profile: profileRow ?? null,
    };
  } catch (error) {
    console.error('Database user profile fetch failed:', error);
    throw new Error('Failed to load user profile.', { cause: error });
  }
}

export async function upsertPersonalProfile(
  uid: string,
  fallbackUser: UpsertUserInput,
  input: UpsertPersonalProfileInput
) {
  try {
    const userRow = await upsertUser({
      ...fallbackUser,
      uid,
      firstName: input.firstName?.trim() || fallbackUser.firstName,
      lastName: input.lastName?.trim() || fallbackUser.lastName,
      displayName:
        input.firstName?.trim() || input.lastName?.trim()
          ? `${input.firstName?.trim() || fallbackUser.firstName} ${
              input.lastName?.trim() || fallbackUser.lastName
            }`.trim()
          : fallbackUser.displayName,
    });

    const [existingProfile] = await db
      .select()
      .from(personalProfiles)
      .where(eq(personalProfiles.userId, userRow.id))
      .limit(1);

    const resolveStr = (
      val: string | null | undefined,
      prev: string | null | undefined
    ): string | null => {
      if (val === undefined) return prev ?? null;
      if (val === null) return null;
      const trimmed = val.trim();
      return trimmed ? trimmed : null;
    };

    const resolveNum = (
      val: number | null | undefined,
      prev: number | null | undefined
    ): number | null => {
      if (val === undefined) return prev ?? null;
      if (val === null) return null;
      return Number.isFinite(val) ? val : null;
    };

    const nextConsent =
      typeof input.sharingConsent === 'boolean'
        ? input.sharingConsent
        : (existingProfile?.sharingConsent ?? false);

    const nextConsentAt =
      typeof input.sharingConsent === 'boolean'
        ? input.sharingConsent
          ? new Date()
          : null
        : (existingProfile?.sharingConsentAt ?? null);

    const valuesPayload = {
      userId: userRow.id,
      dateOfBirth: resolveStr(input.dateOfBirth, existingProfile?.dateOfBirth),
      phone: resolveStr(input.phone, existingProfile?.phone),
      organization: resolveStr(input.organization, existingProfile?.organization),
      roleTitle: resolveStr(input.roleTitle, existingProfile?.roleTitle),
      hometown: resolveStr(input.hometown, existingProfile?.hometown),
      locationAddress: resolveStr(input.locationAddress, existingProfile?.locationAddress),
      locationCity: resolveStr(input.locationCity, existingProfile?.locationCity),
      locationRegion: resolveStr(input.locationRegion, existingProfile?.locationRegion),
      locationCountry: resolveStr(input.locationCountry, existingProfile?.locationCountry),
      locationLat: resolveNum(input.locationLat, existingProfile?.locationLat),
      locationLng: resolveNum(input.locationLng, existingProfile?.locationLng),
      locationPlaceId: resolveStr(input.locationPlaceId, existingProfile?.locationPlaceId),
      avatarPreset: resolveStr(input.avatarPreset, existingProfile?.avatarPreset) ?? 'cosmic',
      avatarBg: resolveStr(input.avatarBg, existingProfile?.avatarBg) ?? 'cobalt',
      avatarIcon: resolveStr(input.avatarIcon, existingProfile?.avatarIcon) ?? 'sparkles',
      bio: resolveStr(input.bio, existingProfile?.bio),
      sharingConsent: nextConsent,
      sharingConsentAt: nextConsentAt,
      updatedAt: new Date(),
    };

    const [profileRow] = await db
      .insert(personalProfiles)
      .values(valuesPayload)
      .onConflictDoUpdate({
        target: personalProfiles.userId,
        set: {
          dateOfBirth: valuesPayload.dateOfBirth,
          phone: valuesPayload.phone,
          organization: valuesPayload.organization,
          roleTitle: valuesPayload.roleTitle,
          hometown: valuesPayload.hometown,
          locationAddress: valuesPayload.locationAddress,
          locationCity: valuesPayload.locationCity,
          locationRegion: valuesPayload.locationRegion,
          locationCountry: valuesPayload.locationCountry,
          locationLat: valuesPayload.locationLat,
          locationLng: valuesPayload.locationLng,
          locationPlaceId: valuesPayload.locationPlaceId,
          avatarPreset: valuesPayload.avatarPreset,
          avatarBg: valuesPayload.avatarBg,
          avatarIcon: valuesPayload.avatarIcon,
          bio: valuesPayload.bio,
          sharingConsent: valuesPayload.sharingConsent,
          sharingConsentAt: valuesPayload.sharingConsentAt,
          updatedAt: valuesPayload.updatedAt,
        },
      })
      .returning();

    return {
      user: userRow,
      profile: profileRow,
    };
  } catch (error) {
    console.error('Database personal profile upsert failed:', error);
    throw new Error('Failed to update personal information.', { cause: error });
  }
}

export async function saveUserLocation(
  uid: string,
  fallbackUser: UpsertUserInput,
  input: SaveLocationInput
) {
  try {
    const userRow = await upsertUser({ ...fallbackUser, uid });

    const [locationRow] = await db
      .insert(userLocations)
      .values({
        userId: userRow.id,
        latitude: input.latitude,
        longitude: input.longitude,
        accuracyMeters: input.accuracyMeters ?? null,
        formattedAddress: input.formattedAddress,
        city: input.city ?? null,
        region: input.region ?? null,
        country: input.country ?? null,
        placeId: input.placeId ?? null,
        captureMethod: input.captureMethod,
        note: input.note ?? null,
      })
      .returning();

    // Keep private profile's latest location synchronized for the owner themselves
    const [existingProfile] = await db
      .select({ id: personalProfiles.id })
      .from(personalProfiles)
      .where(eq(personalProfiles.userId, userRow.id))
      .limit(1);

    if (existingProfile) {
      await db
        .update(personalProfiles)
        .set({
          locationAddress: input.formattedAddress,
          locationCity: input.city ?? null,
          locationRegion: input.region ?? null,
          locationCountry: input.country ?? null,
          locationLat: input.latitude,
          locationLng: input.longitude,
          locationPlaceId: input.placeId ?? null,
          hometown:
            [input.city, input.region, input.country].filter(Boolean).join(', ') ||
            input.formattedAddress,
          updatedAt: new Date(),
        })
        .where(eq(personalProfiles.userId, userRow.id));
    } else {
      await db.insert(personalProfiles).values({
        userId: userRow.id,
        locationAddress: input.formattedAddress,
        locationCity: input.city ?? null,
        locationRegion: input.region ?? null,
        locationCountry: input.country ?? null,
        locationLat: input.latitude,
        locationLng: input.longitude,
        locationPlaceId: input.placeId ?? null,
        hometown:
          [input.city, input.region, input.country].filter(Boolean).join(', ') ||
          input.formattedAddress,
        avatarPreset: 'cosmic',
        avatarBg: 'cobalt',
        avatarIcon: 'compass',
        sharingConsent: false,
        updatedAt: new Date(),
      });
    }

    return locationRow;
  } catch (error) {
    console.error('Database location insert failed:', error);
    throw new Error('Failed to save user location.', { cause: error });
  }
}

export async function getUserLocationsByUid(uid: string) {
  try {
    return await db
      .select({
        id: userLocations.id,
        latitude: userLocations.latitude,
        longitude: userLocations.longitude,
        accuracyMeters: userLocations.accuracyMeters,
        formattedAddress: userLocations.formattedAddress,
        city: userLocations.city,
        region: userLocations.region,
        country: userLocations.country,
        placeId: userLocations.placeId,
        captureMethod: userLocations.captureMethod,
        note: userLocations.note,
        createdAt: userLocations.createdAt,
      })
      .from(userLocations)
      .innerJoin(users, eq(userLocations.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(userLocations.createdAt))
      .limit(10);
  } catch (error) {
    console.error('Database user locations query failed:', error);
    throw new Error('Failed to load saved locations.', { cause: error });
  }
}

export async function deleteUserLocationsByUid(uid: string) {
  try {
    const [userRow] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (!userRow) return 0;

    const deleted = await db
      .delete(userLocations)
      .where(eq(userLocations.userId, userRow.id))
      .returning({ id: userLocations.id });

    await db
      .update(personalProfiles)
      .set({
        locationAddress: null,
        locationCity: null,
        locationRegion: null,
        locationCountry: null,
        locationLat: null,
        locationLng: null,
        locationPlaceId: null,
        updatedAt: new Date(),
      })
      .where(eq(personalProfiles.userId, userRow.id));

    return deleted.length;
  } catch (error) {
    console.error('Database location delete failed:', error);
    throw new Error('Failed to clear saved locations.', { cause: error });
  }
}

/**
 * Returns visitor records ONLY for users who explicitly granted sharingConsent === true.
 * Never exposes private details of any user who kept sharingConsent === false.
 */
export async function getConsentedOwnerDirectory(limitCount = 100) {
  try {
    const userRows = await db
      .select({
        id: users.id,
        displayName: users.displayName,
        email: users.email,
        authProvider: users.authProvider,
        dateOfBirth: personalProfiles.dateOfBirth,
        locationAddress: personalProfiles.locationAddress,
        locationCity: personalProfiles.locationCity,
        locationRegion: personalProfiles.locationRegion,
        locationCountry: personalProfiles.locationCountry,
        bio: personalProfiles.bio,
        sharingConsentAt: personalProfiles.sharingConsentAt,
      })
      .from(users)
      .innerJoin(
        personalProfiles,
        and(
          eq(users.id, personalProfiles.userId),
          eq(personalProfiles.sharingConsent, true)
        )
      )
      .orderBy(desc(personalProfiles.sharingConsentAt))
      .limit(limitCount);

    return userRows;
  } catch (error) {
    console.error('Database consented directory query failed:', error);
    throw new Error('Failed to load consented directory.', { cause: error });
  }
}

export async function saveContactMessage(
  uid: string | null,
  fallbackUser: UpsertUserInput | null,
  input: SaveContactInput
) {
  try {
    let userId: number | null = null;
    if (uid && fallbackUser) {
      const userRow = await upsertUser(fallbackUser);
      userId = userRow.id;
    }

    const [row] = await db
      .insert(contactMessages)
      .values({
        userId,
        senderName: input.senderName,
        senderEmail: input.senderEmail,
        subject: input.subject,
        message: input.message,
      })
      .returning();

    return row;
  } catch (error) {
    console.error('Database contact message insert failed:', error);
    throw new Error('Failed to record contact message.', { cause: error });
  }
}
