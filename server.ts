import * as dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  deleteUserLocationsByUid,
  getConsentedOwnerDirectory,
  getUserLocationsByUid,
  getUserWithProfile,
  saveContactMessage,
  saveUserLocation,
  upsertPersonalProfile,
  upsertUser,
  type UpsertUserInput,
} from './src/db/users.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OWNER_EMAIL = 'arjunraichura0502@gmail.com';
const PORT = Number(process.env['PORT'] || 3000);
const IS_PRODUCTION = process.env['NODE_ENV'] === 'production';

function buildFallbackUserInput(
  req: AuthRequest,
  overrides?: { firstName?: unknown; lastName?: unknown; provider?: unknown }
): UpsertUserInput {
  const decoded = req.user!;
  const rawName = (decoded.name || 'Aurora Member').trim();
  const parts = rawName.split(/\s+/);
  const firstFromToken = parts[0] || 'Aurora';
  const lastFromToken = parts.slice(1).join(' ') || 'Member';

  const firstName =
    typeof overrides?.firstName === 'string' && overrides.firstName.trim()
      ? overrides.firstName.trim().slice(0, 80)
      : firstFromToken.slice(0, 80);

  const lastName =
    typeof overrides?.lastName === 'string' && overrides.lastName.trim()
      ? overrides.lastName.trim().slice(0, 80)
      : lastFromToken.slice(0, 80);

  const tokenProvider = decoded.firebase?.sign_in_provider ?? 'password';
  const provider =
    typeof overrides?.provider === 'string' && overrides.provider.trim()
      ? overrides.provider.trim().slice(0, 40)
      : tokenProvider;

  return {
    uid: decoded.uid,
    email: (decoded.email || '').trim().slice(0, 254),
    firstName,
    lastName,
    displayName: `${firstName} ${lastName}`.trim().slice(0, 160),
    authProvider: provider,
    photoUrl: typeof decoded.picture === 'string' ? decoded.picture.slice(0, 512) : null,
    emailVerified: Boolean(decoded.email_verified),
  };
}

function isPortfolioOwner(req: AuthRequest): boolean {
  const email = req.user?.email?.toLowerCase().trim() ?? '';
  return email === OWNER_EMAIL && Boolean(req.user?.email_verified);
}

interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

function extractAddressParts(components: AddressComponent[] = []) {
  let city: string | null = null;
  let region: string | null = null;
  let country: string | null = null;

  for (const comp of components) {
    if (!city && (comp.types.includes('locality') || comp.types.includes('postal_town'))) {
      city = comp.long_name;
    }
    if (!city && comp.types.includes('administrative_area_level_2')) {
      city = comp.long_name;
    }
    if (!region && comp.types.includes('administrative_area_level_1')) {
      region = comp.long_name;
    }
    if (!country && comp.types.includes('country')) {
      country = comp.long_name;
    }
  }

  return { city, region, country };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const userInput = buildFallbackUserInput(req, {
        firstName: body['firstName'],
        lastName: body['lastName'],
        provider: body['provider'],
      });
      const userRow = await upsertUser(userInput);
      const bundle = await getUserWithProfile(req.user!.uid);

      res.json({
        user: bundle?.user ?? userRow,
        profile: bundle?.profile ?? null,
        isOwner: isPortfolioOwner(req),
      });
    } catch (error) {
      console.error('Auth sync error:', error);
      res.status(500).json({ error: 'Unable to synchronize user record.' });
    }
  });

  app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      let bundle = await getUserWithProfile(uid);
      if (!bundle) {
        await upsertUser(buildFallbackUserInput(req));
        bundle = await getUserWithProfile(uid);
      }
      res.json({
        user: bundle?.user ?? null,
        profile: bundle?.profile ?? null,
        isOwner: isPortfolioOwner(req),
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: 'Unable to load profile data.' });
    }
  });

  app.put('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const cleanStr = (val: unknown, max: number) =>
        typeof val === 'string' ? val.trim().slice(0, max) : undefined;
      const cleanNullableStr = (val: unknown, max: number) => {
        if (val === null) return null;
        if (typeof val === 'string') return val.trim().slice(0, max);
        return undefined;
      };

      let dateOfBirth: string | null | undefined;
      if (body['dateOfBirth'] === null || body['dateOfBirth'] === '') {
        dateOfBirth = null;
      } else if (typeof body['dateOfBirth'] === 'string') {
        const dobTrim = body['dateOfBirth'].trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dobTrim)) {
          res.status(400).json({ error: 'Date of birth must use YYYY-MM-DD format.' });
          return;
        }
        const parsedDob = new Date(`${dobTrim}T00:00:00Z`);
        const year = parsedDob.getUTCFullYear();
        if (
          Number.isNaN(parsedDob.getTime()) ||
          year < 1900 ||
          parsedDob > new Date()
        ) {
          res.status(400).json({ error: 'Please enter a valid date of birth.' });
          return;
        }
        dateOfBirth = dobTrim;
      }

      let locationLat: number | null | undefined;
      let locationLng: number | null | undefined;
      if (body['locationLat'] === null && body['locationLng'] === null) {
        locationLat = null;
        locationLng = null;
      } else if (
        body['locationLat'] !== undefined &&
        body['locationLng'] !== undefined &&
        body['locationLat'] !== null &&
        body['locationLng'] !== null
      ) {
        const lat = Number(body['locationLat']);
        const lng = Number(body['locationLng']);
        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          lat < -90 ||
          lat > 90 ||
          lng < -180 ||
          lng > 180
        ) {
          res.status(400).json({ error: 'Invalid geographic coordinates.' });
          return;
        }
        locationLat = lat;
        locationLng = lng;
      }

      const sharingConsent =
        typeof body['sharingConsent'] === 'boolean' ? body['sharingConsent'] : undefined;

      const updated = await upsertPersonalProfile(req.user!.uid, buildFallbackUserInput(req), {
        firstName: cleanStr(body['firstName'], 80),
        lastName: cleanStr(body['lastName'], 80),
        dateOfBirth,
        phone: cleanNullableStr(body['phone'], 40),
        organization: cleanNullableStr(body['organization'], 140),
        roleTitle: cleanNullableStr(body['roleTitle'], 140),
        hometown: cleanNullableStr(body['hometown'], 140),
        locationAddress: cleanNullableStr(body['locationAddress'], 300),
        locationCity: cleanNullableStr(body['locationCity'], 120),
        locationRegion: cleanNullableStr(body['locationRegion'], 120),
        locationCountry: cleanNullableStr(body['locationCountry'], 120),
        locationLat,
        locationLng,
        locationPlaceId: cleanNullableStr(body['locationPlaceId'], 200),
        avatarPreset: cleanNullableStr(body['avatarPreset'], 40),
        avatarBg: cleanNullableStr(body['avatarBg'], 32),
        avatarIcon: cleanNullableStr(body['avatarIcon'], 32),
        bio: cleanNullableStr(body['bio'], 500),
        sharingConsent,
      });

      res.json({
        user: updated.user,
        profile: updated.profile,
        isOwner: isPortfolioOwner(req),
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: 'Unable to save personal information.' });
    }
  });

  app.get('/api/locations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const owner = isPortfolioOwner(req);
      const [myLocations, consentedDirectory] = await Promise.all([
        getUserLocationsByUid(uid),
        owner ? getConsentedOwnerDirectory(100) : Promise.resolve([]),
      ]);

      res.json({
        myLocations,
        isOwner: owner,
        consentedDirectory,
      });
    } catch (error) {
      console.error('Get locations error:', error);
      res.status(500).json({ error: 'Unable to load location data.' });
    }
  });

  app.post('/api/locations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const latitude = Number(body['latitude']);
      const longitude = Number(body['longitude']);
      const accuracyRaw = body['accuracyMeters'];
      const accuracyMeters =
        accuracyRaw !== undefined && accuracyRaw !== null && Number.isFinite(Number(accuracyRaw))
          ? Number(accuracyRaw)
          : null;

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
        return;
      }

      const formattedAddress =
        typeof body['formattedAddress'] === 'string' && body['formattedAddress'].trim()
          ? body['formattedAddress'].trim().slice(0, 300)
          : `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

      const rawMethod = body['captureMethod'];
      const captureMethod =
        rawMethod === 'browser_gps' || rawMethod === 'map_pin' || rawMethod === 'address_search'
          ? rawMethod
          : 'map_pin';

      const cleanNullable = (val: unknown, max: number) =>
        typeof val === 'string' && val.trim() ? val.trim().slice(0, max) : null;

      const created = await saveUserLocation(req.user!.uid, buildFallbackUserInput(req), {
        latitude,
        longitude,
        accuracyMeters,
        formattedAddress,
        city: cleanNullable(body['city'], 120),
        region: cleanNullable(body['region'], 120),
        country: cleanNullable(body['country'], 120),
        placeId: cleanNullable(body['placeId'], 200),
        captureMethod,
        note: cleanNullable(body['note'], 240),
      });

      res.status(201).json({ location: created });
    } catch (error) {
      console.error('Save location error:', error);
      res.status(500).json({ error: 'Unable to store location record.' });
    }
  });

  app.delete('/api/locations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const removedCount = await deleteUserLocationsByUid(req.user!.uid);
      res.json({ deleted: removedCount });
    } catch (error) {
      console.error('Delete locations error:', error);
      res.status(500).json({ error: 'Unable to clear location records.' });
    }
  });

  app.post('/api/geocode/reverse', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const lat = Number(body['latitude']);
      const lng = Number(body['longitude']);

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        res.status(400).json({ error: 'Invalid coordinates.' });
        return;
      }

      const apiKey =
        process.env['GOOGLE_MAPS_API_KEY'] || process.env['VITE_GOOGLE_MAPS_API_KEY'] || '';
      if (!apiKey) {
        res.json({
          formattedAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          city: null,
          region: null,
          country: null,
          placeId: null,
        });
        return;
      }

      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${encodeURIComponent(
        `${lat},${lng}`
      )}&key=${encodeURIComponent(apiKey)}`;

      const upstream = await fetch(url);
      if (upstream.status === 429) {
        res.status(429).json({ error: 'Google Maps Geocoding quota exceeded.' });
        return;
      }

      const payload = (await upstream.json()) as {
        status?: string;
        results?: Array<{
          formatted_address?: string;
          place_id?: string;
          address_components?: AddressComponent[];
        }>;
      };

      if (payload.status === 'OVER_QUERY_LIMIT' || payload.status === 'RESOURCE_EXHAUSTED') {
        res.status(429).json({ error: 'Google Maps Geocoding quota exceeded.' });
        return;
      }

      const top = payload.results?.[0];
      if (!top) {
        res.json({
          formattedAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          city: null,
          region: null,
          country: null,
          placeId: null,
        });
        return;
      }

      const { city, region, country } = extractAddressParts(top.address_components);
      res.json({
        formattedAddress: top.formatted_address ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        city,
        region,
        country,
        placeId: top.place_id ?? null,
      });
    } catch (error) {
      console.error('Reverse geocode error:', error);
      res.status(500).json({ error: 'Unable to resolve address details.' });
    }
  });

  app.post('/api/contact', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const senderName = typeof body['name'] === 'string' ? body['name'].trim().slice(0, 100) : '';
      const senderEmail =
        typeof body['email'] === 'string' ? body['email'].trim().slice(0, 254) : '';
      const subject =
        typeof body['subject'] === 'string' ? body['subject'].trim().slice(0, 180) : '';
      const message =
        typeof body['message'] === 'string' ? body['message'].trim().slice(0, 2000) : '';

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (
        senderName.length < 2 ||
        !emailPattern.test(senderEmail) ||
        subject.length < 3 ||
        message.length < 10
      ) {
        res.status(400).json({ error: 'Please complete all required contact fields.' });
        return;
      }

      const saved = await saveContactMessage(req.user!.uid, buildFallbackUserInput(req), {
        senderName,
        senderEmail,
        subject,
        message,
      });

      res.status(201).json({ message: saved });
    } catch (error) {
      console.error('Contact save error:', error);
      res.status(500).json({ error: 'Unable to record message.' });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
