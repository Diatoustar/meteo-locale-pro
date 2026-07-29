import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Droplets,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO, isSameHour, isAfter } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from './lib/utils';
import {
  ATMOSPHERE_STYLES,
  buildForecastUrl,
  getAtmosphere,
  getDailyTip,
  getWeatherDescription,
  getWeatherIcon,
  windDirectionLabel,
  type GeoResult,
  type LocationInfo,
  type WeatherData,
} from './lib/weather';

const DEFAULT_LOCATION: LocationInfo = {
  city: 'Paris',
  country: 'France',
  lat: 48.8566,
  lon: 2.3522,
};

export default function App() {
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoDenied, setGeoDenied] = useState(false);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchWeather = useCallback(async (loc: LocationInfo, soft = false) => {
    if (!soft) setLoading(true);
    setError(null);
    try {
      const response = await fetch(buildForecastUrl(loc.lat, loc.lon));
      if (!response.ok) throw new Error('Échec de la récupération météo');
      const data: WeatherData = await response.json();
      setWeather(data);
      setLocation(loc);
    } catch {
      setError('Impossible de charger les données météo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const resolvePlaceName = useCallback(async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=fr`,
        { headers: { 'Accept-Language': 'fr' } }
      );
      if (!res.ok) return null;
      const geo = await res.json();
      const city =
        geo.address?.city ||
        geo.address?.town ||
        geo.address?.village ||
        geo.address?.municipality ||
        geo.address?.county ||
        'Position actuelle';
      return {
        city,
        country: geo.address?.country as string | undefined,
        lat,
        lon,
      } satisfies LocationInfo;
    } catch {
      return null;
    }
  }, []);

  const bootstrap = useCallback(async () => {
    if (!navigator.geolocation) {
      setGeoDenied(true);
      await fetchWeather(DEFAULT_LOCATION);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const resolved = await resolvePlaceName(latitude, longitude);
        await fetchWeather(
          resolved ?? {
            city: 'Position actuelle',
            lat: latitude,
            lon: longitude,
          }
        );
      },
      async () => {
        setGeoDenied(true);
        await fetchWeather(DEFAULT_LOCATION);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, [fetchWeather, resolvePlaceName]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const searchCities = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(value.trim())}&count=6&language=fr&format=json`
        );
        const data = await res.json();
        setResults(data.results ?? []);
        setSearchOpen(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 320);
  };

  const selectCity = async (place: GeoResult) => {
    setSearchOpen(false);
    setQuery('');
    setResults([]);
    setRefreshing(true);
    await fetchWeather(
      {
        city: place.name,
        country: place.admin1
          ? `${place.admin1}, ${place.country}`
          : place.country,
        lat: place.latitude,
        lon: place.longitude,
      },
      true
    );
  };

  const handleRefresh = async () => {
    if (!location) return;
    setRefreshing(true);
    await fetchWeather(location, true);
  };

  const useMyLocation = () => {
    setGeoDenied(false);
    setLoading(true);
    setError(null);
    void bootstrap();
  };

  if (loading && !weather) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#07111f]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        >
          <Loader2 className="h-10 w-10 text-sky-300/80" />
        </motion.div>
        <div className="text-center">
          <p className="font-display text-2xl font-semibold tracking-tight">
            Météo du jour
          </p>
          <p className="mt-2 text-sm text-white/45">Préparation du ciel…</p>
        </div>
      </div>
    );
  }

  if (error && !weather) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#07111f] px-6 text-center">
        <AlertCircle className="mb-4 h-10 w-10 text-rose-300" />
        <h2 className="font-display text-3xl font-semibold">Oups</h2>
        <p className="mt-2 mb-8 max-w-sm text-white/50">{error}</p>
        <button
          onClick={() => void fetchWeather(DEFAULT_LOCATION)}
          className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-sky-50"
        >
          Voir Paris
        </button>
      </div>
    );
  }

  const isDay = !!weather?.current.is_day;
  const code = weather?.current.weather_code ?? 0;
  const atmosphere = getAtmosphere(code, isDay);
  const theme = ATMOSPHERE_STYLES[atmosphere];
  const temp = Math.round(weather?.current.temperature_2m ?? 0);

  const now = new Date();
  const hourly =
    weather?.hourly.time
      .map((time, i) => ({
        time,
        temp: weather.hourly.temperature_2m[i],
        code: weather.hourly.weather_code[i],
        precip: weather.hourly.precipitation_probability[i],
        date: parseISO(time),
      }))
      .filter((h) => isAfter(h.date, now) || isSameHour(h.date, now))
      .slice(0, 18) ?? [];

  const weekTemps =
    weather?.daily.temperature_2m_max.flatMap((max, i) => [
      max,
      weather.daily.temperature_2m_min[i],
    ]) ?? [];
  const weekMin = Math.min(...weekTemps);
  const weekMax = Math.max(...weekTemps);

  const sunrise = weather?.daily.sunrise[0]
    ? format(parseISO(weather.daily.sunrise[0]), 'HH:mm')
    : '--';
  const sunset = weather?.daily.sunset[0]
    ? format(parseISO(weather.daily.sunset[0]), 'HH:mm')
    : '--';

  return (
    <div
      className={cn(
        'relative min-h-screen overflow-hidden bg-gradient-to-b transition-[background] duration-700',
        theme.gradient
      )}
    >
      <motion.div
        aria-hidden
        animate={{ y: [0, 18, 0], opacity: [0.55, 0.8, 0.55] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'pointer-events-none absolute -top-24 right-[-8%] h-[26rem] w-[26rem] rounded-full blur-[110px]',
          theme.orbA
        )}
      />
      <motion.div
        aria-hidden
        animate={{ y: [0, -14, 0], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className={cn(
          'pointer-events-none absolute bottom-[-10%] left-[-12%] h-[22rem] w-[22rem] rounded-full blur-[100px]',
          theme.orbB
        )}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <main className="relative z-10 mx-auto max-w-4xl px-5 pb-14 pt-8 md:px-8 md:pt-12">
        {/* Brand + tools */}
        <header className="mb-10 flex flex-col gap-6 md:mb-14">
          <div className="flex items-start justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <h1 className="font-display text-[2.6rem] leading-[0.95] font-semibold tracking-tight md:text-6xl">
                Météo du jour
              </h1>
              <p className="mt-3 max-w-md text-sm text-white/50 md:text-base">
                Le ciel, là où vous êtes — clair, simple, à l’instant.
              </p>
            </motion.div>

            <div className="flex shrink-0 items-center gap-2 pt-2">
              {geoDenied && (
                <button
                  onClick={useMyLocation}
                  className="hidden rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/70 transition hover:bg-white/10 sm:inline-flex"
                >
                  Ma position
                </button>
              )}
              <button
                onClick={() => void handleRefresh()}
                disabled={refreshing}
                className="rounded-full border border-white/15 bg-white/5 p-2.5 transition hover:bg-white/10 disabled:opacity-50"
                title="Rafraîchir"
                aria-label="Rafraîchir"
              >
                <RefreshCw
                  className={cn(
                    'h-4 w-4 text-white/65',
                    refreshing && 'animate-spin text-sky-200'
                  )}
                />
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2 text-sm text-white/65">
              <MapPin className={cn('h-4 w-4', theme.accent)} />
              <span className="font-semibold text-white">
                {location?.city ?? '—'}
              </span>
              {location?.country && (
                <span className="text-white/40">· {location.country}</span>
              )}
              <span className="hidden text-white/25 sm:inline">·</span>
              <span className="hidden capitalize text-white/45 sm:inline">
                {format(new Date(), 'EEEE d MMMM', { locale: fr })}
              </span>
            </div>

            <div ref={searchRef} className="relative w-full sm:w-80">
              <label className="flex items-center gap-2 rounded-full border border-white/12 bg-black/20 px-4 py-2.5 backdrop-blur-md transition focus-within:border-white/30">
                <Search className="h-4 w-4 shrink-0 text-white/40" />
                <input
                  value={query}
                  onChange={(e) => searchCities(e.target.value)}
                  onFocus={() => results.length > 0 && setSearchOpen(true)}
                  placeholder="Chercher une ville"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
                  aria-label="Rechercher une ville"
                />
                {query ? (
                  <button
                    onClick={() => {
                      setQuery('');
                      setResults([]);
                      setSearchOpen(false);
                    }}
                    className="text-white/35 hover:text-white/70"
                    aria-label="Effacer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : searching ? (
                  <Loader2 className="h-4 w-4 animate-spin text-sky-200" />
                ) : null}
              </label>

              <AnimatePresence>
                {searchOpen && results.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0c1726]/95 shadow-2xl backdrop-blur-xl"
                  >
                    {results.map((place) => (
                      <li key={place.id}>
                        <button
                          onClick={() => void selectCity(place)}
                          className="flex w-full flex-col px-4 py-3 text-left transition hover:bg-white/8"
                        >
                          <span className="text-sm font-semibold">
                            {place.name}
                          </span>
                          <span className="text-xs text-white/40">
                            {[place.admin1, place.country]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </header>

        {/* Hero weather */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.55 }}
          className="mb-12 md:mb-16"
        >
          <div className="flex items-end justify-between gap-6">
            <div>
              <motion.p
                key={temp}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display text-[7rem] leading-none font-semibold tracking-[-0.05em] md:text-[9rem]"
              >
                {temp}
                <span className="align-top text-[2.5rem] font-medium text-white/35 md:text-5xl">
                  °
                </span>
              </motion.p>
              <p className={cn('mt-3 text-xl font-medium md:text-2xl', theme.accent)}>
                {getWeatherDescription(code)}
              </p>
              <p className="mt-2 text-sm text-white/45">
                Ressenti {Math.round(weather?.current.apparent_temperature ?? 0)}°
                {weather?.daily.temperature_2m_max[0] != null && (
                  <>
                    {' '}
                    · {Math.round(weather.daily.temperature_2m_min[0])}° /{' '}
                    {Math.round(weather.daily.temperature_2m_max[0])}°
                  </>
                )}
              </p>
            </div>

            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 160, damping: 18, delay: 0.2 }}
              className="mb-4 shrink-0 md:mb-8"
            >
              <div className="rounded-full bg-white/8 p-5 ring-1 ring-white/10 backdrop-blur-sm md:p-7">
                {getWeatherIcon(code, isDay, 'h-14 w-14 md:h-20 md:w-20')}
              </div>
            </motion.div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-7 sm:grid-cols-4">
            <Stat
              icon={<Wind className="h-4 w-4" />}
              label="Vent"
              value={`${Math.round(weather?.current.wind_speed_10m ?? 0)} km/h`}
              hint={windDirectionLabel(weather?.current.wind_direction_10m ?? 0)}
            />
            <Stat
              icon={<Droplets className="h-4 w-4" />}
              label="Humidité"
              value={`${weather?.current.relative_humidity_2m ?? 0}%`}
            />
            <Stat
              icon={<Sunrise className="h-4 w-4" />}
              label="Lever"
              value={sunrise}
            />
            <Stat
              icon={<Sunset className="h-4 w-4" />}
              label="Coucher"
              value={sunset}
            />
          </div>
        </motion.section>

        {/* Hourly */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-xl font-semibold">Heure par heure</h2>
            <span className="text-xs text-white/35">Probabilité de pluie</span>
          </div>
          <div className="hourly-scroll -mx-1 flex gap-1 overflow-x-auto px-1 pb-2">
            {hourly.map((h, i) => {
              const active = i === 0;
              return (
                <div
                  key={h.time}
                  className={cn(
                    'flex min-w-[4.25rem] flex-col items-center gap-2.5 rounded-2xl px-2.5 py-3 transition',
                    active ? 'bg-white/12 ring-1 ring-white/15' : 'hover:bg-white/5'
                  )}
                >
                  <span className="text-[11px] font-medium text-white/45">
                    {active ? 'Maintenant' : format(h.date, 'HH')}h
                  </span>
                  {getWeatherIcon(
                    h.code,
                    h.date.getHours() >= 6 && h.date.getHours() < 20,
                    'h-5 w-5'
                  )}
                  <span className="font-display text-lg font-semibold">
                    {Math.round(h.temp)}°
                  </span>
                  <span className="text-[10px] font-medium text-sky-200/70">
                    {h.precip}%
                  </span>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* Week + tip */}
        <div className="grid gap-10 md:grid-cols-[1.3fr_0.9fr] md:gap-12">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h2 className="mb-5 font-display text-xl font-semibold">Cette semaine</h2>
            <div className="space-y-1">
              {weather?.daily.time.map((time, i) => {
                const isToday = i === 0;
                const min = weather.daily.temperature_2m_min[i];
                const max = weather.daily.temperature_2m_max[i];
                const span = weekMax - weekMin || 1;
                const left = ((min - weekMin) / span) * 100;
                const width = ((max - min) / span) * 100;

                return (
                  <div
                    key={time}
                    className={cn(
                      'grid grid-cols-[4.5rem_2rem_1fr_3.5rem] items-center gap-3 rounded-xl px-2 py-2.5',
                      isToday && 'bg-white/8'
                    )}
                  >
                    <span
                      className={cn(
                        'text-sm font-medium capitalize',
                        isToday ? theme.accent : 'text-white/55'
                      )}
                    >
                      {isToday
                        ? 'Aujourd’hui'
                        : format(parseISO(time), 'EEEE', { locale: fr })}
                    </span>
                    <span className="flex justify-center">
                      {getWeatherIcon(weather.daily.weather_code[i], true, 'h-5 w-5')}
                    </span>
                    <div className="relative h-1.5 rounded-full bg-white/10">
                      <div
                        className="absolute top-0 h-1.5 rounded-full bg-gradient-to-r from-sky-300/70 to-amber-200/80"
                        style={{ left: `${left}%`, width: `${Math.max(width, 8)}%` }}
                      />
                    </div>
                    <div className="flex justify-end gap-2 text-sm tabular-nums">
                      <span className="text-white/40">{Math.round(min)}°</span>
                      <span className="font-semibold">{Math.round(max)}°</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>

          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col justify-between gap-8"
          >
            <div>
              <h2 className="mb-4 font-display text-xl font-semibold">Conseil</h2>
              <p className="text-[15px] leading-relaxed text-white/65">
                {getDailyTip(
                  code,
                  weather?.current.temperature_2m ?? 0,
                  weather?.current.precipitation ?? 0
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
              <div>
                <div className="mb-1 flex items-center gap-1.5 text-white/40">
                  <Sun className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider">
                    UV max
                  </span>
                </div>
                <p className="font-display text-2xl font-semibold">
                  {Math.round(weather?.daily.uv_index_max[0] ?? 0)}
                </p>
              </div>
              <div>
                <div className="mb-1 flex items-center gap-1.5 text-white/40">
                  <Thermometer className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider">
                    Pression
                  </span>
                </div>
                <p className="font-display text-2xl font-semibold">
                  {Math.round(weather?.current.pressure_msl ?? 0)}
                  <span className="ml-1 text-sm font-sans font-medium text-white/35">
                    hPa
                  </span>
                </p>
              </div>
            </div>
          </motion.aside>
        </div>

        <footer className="mt-14 text-center text-[11px] tracking-wide text-white/25">
          Météo du jour · Open-Meteo & OpenStreetMap · {new Date().getFullYear()}
        </footer>
      </main>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-white/40">
        {icon}
        <span className="text-[11px] font-semibold uppercase tracking-wider">
          {label}
        </span>
      </div>
      <p className="text-base font-semibold tracking-tight">
        {value}
        {hint ? (
          <span className="ml-1.5 text-sm font-medium text-white/35">{hint}</span>
        ) : null}
      </p>
    </div>
  );
}
