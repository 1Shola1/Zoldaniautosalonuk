import {useEffect, useRef, useState} from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {ArrowUpRight, MapPin} from 'lucide-react';
import {SITE_CONFIG} from '../config/siteConfig';

interface ResolvedStudioPlace {
  lat: number;
  lng: number;
  displayName: string;
  formattedAddress: string;
}

// Share one Places API lookup across Footer and ContactPage to minimize requests.
let cachedStudioPlace: ResolvedStudioPlace | null = null;
let inFlightLookup: Promise<ResolvedStudioPlace | null> | null = null;
let lookupFailed = false;

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as {status?: unknown; code?: unknown; message?: unknown};
  const message = String(record.message ?? '');
  return (
    record.status === 429 ||
    record.status === 'RESOURCE_EXHAUSTED' ||
    record.status === 'OVER_QUERY_LIMIT' ||
    record.code === 'RESOURCE_EXHAUSTED' ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('QuotaExceededError') ||
    message.includes('OverQuotaMapError')
  );
}

interface StudioMarkerProps {
  place: ResolvedStudioPlace;
  compact: boolean;
}

function StudioMarker({place, compact}: StudioMarkerProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{lat: place.lat, lng: place.lng}}
        title={place.displayName}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#101010"
          borderColor="#F4F2ED"
          glyphColor="#F4F2ED"
          scale={compact ? 0.9 : 1.15}
        />
      </AdvancedMarker>
      {infoOpen && marker && !compact && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-1 text-[#141413]">
            <p className="text-[13px] font-semibold">{place.displayName}</p>
            <p className="mt-1 text-[12px] leading-[1.45] text-[#52524E]">
              {place.formattedAddress}
            </p>
            <a
              href={SITE_CONFIG.contact.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#141413] underline underline-offset-2"
            >
              Directions
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface StudioMapLoaderProps {
  compact: boolean;
  onResolved: (place: ResolvedStudioPlace | null) => void;
}

function StudioMapLoader({compact, onResolved}: StudioMapLoaderProps) {
  const placesLibrary = useMapsLibrary('places');
  const [place, setPlace] = useState<ResolvedStudioPlace | null>(cachedStudioPlace);
  const onResolvedRef = useRef(onResolved);
  const queryText = SITE_CONFIG.contact.addressLine1;

  onResolvedRef.current = onResolved;

  useEffect(() => {
    if (cachedStudioPlace) {
      setPlace(cachedStudioPlace);
      onResolvedRef.current(cachedStudioPlace);
      return;
    }
    if (lookupFailed) {
      onResolvedRef.current(null);
      return;
    }
    if (!placesLibrary) return;

    let cancelled = false;

    if (!inFlightLookup) {
      inFlightLookup = placesLibrary.Place.searchByText({
        textQuery: queryText,
        fields: ['displayName', 'formattedAddress', 'location'],
        maxResultCount: 1,
        language: 'en-GB',
        region: 'gb',
      })
        .then(
          ({
            places,
          }: {
            places?: Array<{
              location?: {lat: number | (() => number); lng: number | (() => number)} | null;
              displayName?: string | null;
              formattedAddress?: string | null;
            }>;
          }) => {
            const match = places?.[0];
            const loc = match?.location;
            if (!loc) {
              lookupFailed = true;
              return null;
            }
            const resolved: ResolvedStudioPlace = {
              lat: typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat),
              lng: typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng),
              displayName: match?.displayName || SITE_CONFIG.brandName,
              formattedAddress: match?.formattedAddress || SITE_CONFIG.contact.addressLine1,
            };
            cachedStudioPlace = resolved;
            return resolved;
          }
        )
        .catch((err: unknown) => {
          lookupFailed = true;
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          console.error('Unable to resolve studio location on Google Maps:', err);
          return null;
        });
    }

    const activeLookup = inFlightLookup;
    activeLookup?.then((resolved) => {
      if (cancelled) return;
      if (resolved) {
        setPlace(resolved);
      }
      onResolvedRef.current(resolved);
    });

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, queryText]);

  if (!place) return null;

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      defaultCenter={{lat: place.lat, lng: place.lng}}
      defaultZoom={compact ? 15 : 16}
      gestureHandling={compact ? 'cooperative' : 'greedy'}
      disableDefaultUI={compact}
      streetViewControl={!compact}
      mapTypeControl={false}
      fullscreenControl={!compact}
      className="h-full w-full"
    >
      <StudioMarker place={place} compact={compact} />
    </GoogleMap>
  );
}

interface StudioMapProps {
  heightClass?: string;
  compact?: boolean;
  showOpenButton?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
}

export function StudioMap({
  heightClass = 'h-[360px] sm:h-[440px]',
  compact = false,
  showOpenButton = true,
  theme = 'light',
  className = '',
}: StudioMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || '';
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedStudioPlace | null>(cachedStudioPlace);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>(
    cachedStudioPlace ? 'ready' : !apiKey || lookupFailed ? 'fallback' : 'loading'
  );
  const [quotaBlocked, setQuotaBlocked] = useState(false);

  useEffect(() => {
    const onQuota = () => setQuotaBlocked(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const handleResolved = (place: ResolvedStudioPlace | null) => {
    if (place) {
      setResolvedPlace(place);
      setStatus('ready');
    } else {
      setStatus('fallback');
    }
  };

  const showLiveMap = Boolean(apiKey) && !quotaBlocked && status !== 'fallback';
  const fallbackBg =
    theme === 'dark'
      ? 'bg-[#181818] text-[#F4F2ED]'
      : 'bg-[#E9E6DF] text-[#141413]';
  const mutedText = theme === 'dark' ? 'text-[#A7A7A0]' : 'text-[#52524E]';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[8px] border ${
        theme === 'dark' ? 'border-white/12' : 'border-black/12'
      } ${heightClass} ${className}`}
    >
      {showLiveMap ? (
        <>
          <div className="h-full w-full">
            <StudioMapLoader compact={compact} onResolved={handleResolved} />
          </div>
          {!resolvedPlace && (
            <div
              className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 ${fallbackBg}`}
            >
              <MapPin className="h-5 w-5 opacity-60" strokeWidth={1.7} />
              <p className={`text-[12px] ${mutedText}`}>Loading live map…</p>
            </div>
          )}
        </>
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between ${
            compact ? 'p-4 text-[12px]' : 'p-6 sm:p-8'
          } ${fallbackBg}`}
        >
          <div className="flex items-start gap-2.5">
            <MapPin
              className={`mt-0.5 shrink-0 ${compact ? 'h-4 w-4' : 'h-5 w-5'}`}
              strokeWidth={1.7}
            />
            <div>
              <p className={`font-semibold ${compact ? 'text-[12px]' : 'text-[15px]'}`}>
                {SITE_CONFIG.brandName}
              </p>
              <p className={`mt-1 leading-[1.45] ${mutedText} ${compact ? 'text-[11px]' : 'text-[14px]'}`}>
                {SITE_CONFIG.contact.addressLine1}
              </p>
            </div>
          </div>

          <a
            href={SITE_CONFIG.contact.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex w-fit items-center gap-1.5 rounded-full font-semibold transition-opacity hover:opacity-85 ${
              theme === 'dark'
                ? 'bg-[#F4F2ED] text-[#101010]'
                : 'bg-[#101010] text-[#F4F2ED]'
            } ${compact ? 'px-3 py-1.5 text-[11px]' : 'px-5 py-2.5 text-[13px]'}`}
          >
            Open in Google Maps
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.9} />
          </a>
        </div>
      )}

      {showLiveMap && resolvedPlace && showOpenButton && (
        <a
          href={SITE_CONFIG.contact.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`absolute z-10 inline-flex items-center gap-1.5 rounded-full bg-[#101010] font-semibold text-[#F4F2ED] shadow-md transition-colors hover:bg-[#262626] ${
            compact
              ? 'top-2 left-2 px-3 py-1.5 text-[11px]'
              : 'top-4 left-4 px-5 py-2.5 text-[13px]'
          }`}
        >
          Open in Google Maps
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.9} />
        </a>
      )}
    </div>
  );
}
