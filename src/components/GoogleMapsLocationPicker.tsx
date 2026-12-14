/// <reference types="google.maps" />
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { LocateFixed, MapPin, X } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { authFetch } from '../firebase';
import { formatLocationOrigin } from '../utils/portfolioLogic';
import { MetallicButton } from './ui/metallic-button';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export interface ResolvedLocationPayload {
  formattedAddress: string;
  city: string | null;
  region: string | null;
  country: string | null;
  lat: number | null;
  lng: number | null;
  placeId: string | null;
  captureMethod: 'browser_gps' | 'address_search' | 'manual_entry';
}

function extractAddressComponents(
  components?: google.maps.places.AddressComponent[]
) {
  let city: string | null = null;
  let region: string | null = null;
  let country: string | null = null;

  for (const comp of components ?? []) {
    if (!city && (comp.types.includes('locality') || comp.types.includes('postal_town'))) {
      city = comp.longText ?? null;
    }
    if (!city && comp.types.includes('administrative_area_level_2')) {
      city = comp.longText ?? null;
    }
    if (!region && comp.types.includes('administrative_area_level_1')) {
      region = comp.longText ?? null;
    }
    if (!country && comp.types.includes('country')) {
      country = comp.longText ?? null;
    }
  }
  return { city, region, country };
}

function PlacesAutocompleteField({
  onSelect,
  variant = 'profile',
}: {
  onSelect: (payload: ResolvedLocationPayload) => void;
  variant?: 'signup' | 'profile';
}) {
  const placesLibrary = useMapsLibrary('places');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!placesLibrary || !hostRef.current) return;
    const host = hostRef.current;
    const autocomplete = new placesLibrary.PlaceAutocompleteElement();
    (autocomplete as HTMLElement & { placeholder?: string }).placeholder =
      'Search city, area, or address...';
    const useDarkPalette =
      variant === 'signup' || document.documentElement.classList.contains('dark');
    if (useDarkPalette) {
      autocomplete.style.colorScheme = 'dark';
      autocomplete.style.backgroundColor = '#0F172A';
      autocomplete.style.color = '#f8fafc';
      autocomplete.style.borderRadius = '0.65rem';
      autocomplete.style.setProperty('--gmp-mat-color-surface', '#0F172A');
      autocomplete.style.setProperty('--gmp-mat-color-on-surface', '#f8fafc');
      autocomplete.style.setProperty('--gmp-mat-color-on-surface-variant', '#cbd5e1');
      autocomplete.style.setProperty(
        '--gmp-mat-color-outline-decorative',
        'rgba(255, 255, 255, 0.22)'
      );
    }
    host.appendChild(autocomplete);

    const onPlaceSelect = (rawEvent: Event) => {
      const event = rawEvent as google.maps.places.PlacePredictionSelectEvent;
      const place = event.placePrediction.toPlace();
      void place
        .fetchFields({
          fields: ['location', 'displayName', 'formattedAddress', 'addressComponents', 'id'],
        })
        .then(() => {
          const lat = place.location ? place.location.lat() : null;
          const lng = place.location ? place.location.lng() : null;
          const { city, region, country } = extractAddressComponents(
            place.addressComponents
          );
          const formattedAddress =
            place.formattedAddress ||
            place.displayName ||
            (lat !== null && lng !== null ? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : '');

          onSelectRef.current({
            formattedAddress,
            city,
            region,
            country,
            lat,
            lng,
            placeId: place.id ?? null,
            captureMethod: 'address_search',
          });
        })
        .catch((err: unknown) => {
          const msg = String(err);
          if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          console.error('Google Places selection failed:', err);
        });
    };

    autocomplete.addEventListener('gmp-select', onPlaceSelect);
    return () => {
      autocomplete.removeEventListener('gmp-select', onPlaceSelect);
      host.innerHTML = '';
    };
  }, [placesLibrary, variant]);

  return (
    <div
      className={
        variant === 'signup'
          ? 'w-full rounded-xl border border-white/25 bg-[#0F172A]/90 px-2 py-1 [color-scheme:dark] [&>gmp-place-autocomplete]:[color-scheme:dark]'
          : 'w-full rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-[#0B1120]/90 px-2 py-1 dark:[color-scheme:dark]'
      }
      style={
        variant === 'signup'
          ? ({
              colorScheme: 'dark',
              '--gmp-mat-color-surface': 'rgba(15, 23, 42, 0.92)',
              '--gmp-mat-color-on-surface': '#f8fafc',
              '--gmp-mat-color-on-surface-variant': '#cbd5e1',
              '--gmp-mat-color-outline-decorative': 'rgba(255, 255, 255, 0.22)',
            } as CSSProperties)
          : undefined
      }
    >
      <div ref={hostRef} className="w-full min-h-[36px]" />
    </div>
  );
}

interface GoogleMapsLocationPickerProps {
  value: ResolvedLocationPayload | null;
  onChange: (next: ResolvedLocationPayload | null) => void;
  authenticated?: boolean;
  variant?: 'signup' | 'profile';
}

export function GoogleMapsLocationPicker({
  value,
  onChange,
  authenticated = false,
  variant = 'profile',
}: GoogleMapsLocationPickerProps) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');

  const handleUseCurrentLocation = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('Location access is not supported by this browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        try {
          if (authenticated) {
            const res = await authFetch('/api/geocode/reverse', {
              method: 'POST',
              body: JSON.stringify({ latitude: lat, longitude: lng }),
            });
            if (res.status === 429) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            }
            const geo = res.ok
              ? ((await res.json()) as {
                  formattedAddress?: string;
                  city?: string | null;
                  region?: string | null;
                  country?: string | null;
                  placeId?: string | null;
                })
              : {};

            onChange({
              formattedAddress:
                geo.formattedAddress || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
              city: geo.city ?? null,
              region: geo.region ?? null,
              country: geo.country ?? null,
              lat,
              lng,
              placeId: geo.placeId ?? null,
              captureMethod: 'browser_gps',
            });
          } else {
            onChange({
              formattedAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)} (GPS ready — resolves on sign-up)`,
              city: null,
              region: null,
              country: null,
              lat,
              lng,
              placeId: null,
              captureMethod: 'browser_gps',
            });
          }
        } catch {
          onChange({
            formattedAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            city: null,
            region: null,
            country: null,
            lat,
            lng,
            placeId: null,
            captureMethod: 'browser_gps',
          });
        } finally {
          setLocating(false);
        }
      },
      (geoErr) => {
        setLocating(false);
        setError(
          geoErr.code === 1
            ? 'Location permission declined. Search your city using Google Places above.'
            : 'Unable to detect coordinates right now.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const displayOrigin = value
    ? formatLocationOrigin(value.city, value.region, value.country, value.formattedAddress)
    : '';

  const isSignup = variant === 'signup';

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={
            isSignup
              ? 'text-xs font-medium text-white/75'
              : 'kicker-mono text-slate-600 dark:text-slate-400'
          }
        >
          Location (Google Maps)
        </span>

        <MetallicButton
          size="xs"
          active={!isSignup}
          disabled={locating}
          onClick={handleUseCurrentLocation}
          dataTestId={isSignup ? 'signup-detect-location-btn' : 'profile-detect-location-btn'}
          label={locating ? 'Locating...' : 'Use Current Location'}
          icon={<LocateFixed className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />}
        />
      </div>

      {MAPS_API_KEY ? (
        <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN">
          <PlacesAutocompleteField onSelect={onChange} variant={variant} />
        </APIProvider>
      ) : (
        <input
          type="text"
          value={value?.formattedAddress ?? ''}
          onChange={(e) => {
            const txt = e.target.value;
            onChange(
              txt.trim()
                ? {
                    formattedAddress: txt,
                    city: null,
                    region: null,
                    country: null,
                    lat: value?.lat ?? null,
                    lng: value?.lng ?? null,
                    placeId: null,
                    captureMethod: 'manual_entry',
                  }
                : null
            );
          }}
          placeholder="City, Country (e.g. Mumbai, India)"
          className={
            isSignup
              ? 'w-full h-11 bg-brand-gray border border-white/15 rounded-xl px-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/40'
              : 'w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/15 bg-white/90 dark:bg-[#050812]/80 text-slate-900 dark:text-white focus:outline-none focus:border-sky-400'
          }
        />
      )}

      {value && (
        <div
          className={
            isSignup
              ? 'flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200'
              : 'flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-700 dark:text-slate-200'
          }
        >
          <div className="flex items-center gap-2 min-w-0">
            <MapPin
              className="w-3.5 h-3.5 text-sky-400 shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">{displayOrigin}</span>
          </div>
          <MetallicButton
            size="icon"
            viewMode="icon"
            onClick={() => onChange(null)}
            ariaLabel="Clear location"
            icon={<X className="w-3.5 h-3.5 text-rose-300" />}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="text-[11px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
