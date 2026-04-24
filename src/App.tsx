import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Cloud, 
  CloudRain, 
  CloudSun, 
  CloudLightning, 
  Sun, 
  Wind, 
  Droplets, 
  Thermometer, 
  Navigation, 
  Calendar,
  AlertCircle,
  MapPin,
  Loader2,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from './lib/utils';

// Types for Open-Meteo API
interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    pressure_msl: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

interface LocationInfo {
  name?: string;
  city?: string;
  country?: string;
}

const getWeatherIcon = (code: number, isDay: boolean = true) => {
  if (code === 0) return <Sun className="text-yellow-400" />;
  if (code >= 1 && code <= 3) return <CloudSun className="text-yellow-200" />;
  if (code >= 45 && code <= 48) return <Cloud className="text-slate-400" />;
  if (code >= 51 && code <= 67) return <CloudRain className="text-blue-400" />;
  if (code >= 71 && code <= 77) return <CloudRain className="text-blue-200" />; // Snow simplified
  if (code >= 80 && code <= 82) return <CloudRain className="text-blue-500" />;
  if (code >= 95) return <CloudLightning className="text-purple-400" />;
  return <Cloud className="text-slate-400" />;
};

const getWeatherDescription = (code: number) => {
  const descriptions: Record<number, string> = {
    0: 'Ciel dégagé',
    1: 'Plutôt dégagé',
    2: 'Partiellement nuageux',
    3: 'Couvert',
    45: 'Brouillard',
    48: 'Givre',
    51: 'Bruine légère',
    53: 'Bruine modérée',
    55: 'Bruine dense',
    61: 'Pluie faible',
    63: 'Pluie modérée',
    65: 'Pluie forte',
    80: 'Averses légères',
    81: 'Averses modérées',
    82: 'Averses violentes',
    95: 'Orage',
  };
  return descriptions[code] || 'Inconnu';
};

export default function App() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!coords) return;
    setRefreshing(true);
    await fetchWeather(coords.lat, coords.lon);
    setTimeout(() => setRefreshing(false), 500);
  };

  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      if (!response.ok) throw new Error('Échec de la récupération de la météo');
      const data = await response.json();
      setWeather(data);

      // Reverse geocoding
      const geoResponse = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`
      );
      if (geoResponse.ok) {
        const geoData = await geoResponse.json();
        setLocation({
          city: geoData.address.city || geoData.address.town || geoData.address.village || geoData.address.county,
          country: geoData.address.country
        });
      }
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les données météo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('La géolocalisation n’est pas supportée par votre navigateur.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lon: longitude });
        fetchWeather(latitude, longitude);
      },
      (err) => {
        console.error(err);
        setError('Accès à la localisation refusé. Veuillez l’activer dans vos paramètres.');
        setLoading(false);
      }
    );
  }, [fetchWeather]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="w-12 h-12 text-blue-500" />
        </motion.div>
        <p className="text-slate-400 font-medium animate-pulse">Récupération de votre position...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="bg-red-500/10 p-4 rounded-full mb-4">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Oups !</h2>
        <p className="text-slate-400 mb-6 max-w-sm">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-white text-black px-6 py-2 rounded-full font-semibold hover:bg-slate-200 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/20 p-2.5 rounded-xl">
            <MapPin className="text-blue-400 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold">
              {location?.city || 'Position Actuelle'}
            </h1>
            <p className="text-slate-400 text-sm">{location?.country}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-full hover:bg-white/10 transition-colors disabled:opacity-50"
            title="Rafraîchir"
          >
            <RefreshCw className={cn("w-5 h-5 text-slate-400", refreshing && "animate-spin text-blue-400")} />
          </button>
          <div className="text-right">
            <p className="text-slate-400 text-sm font-medium">
              {format(new Date(), 'EEEE d MMMM', { locale: fr })}
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Weather Card */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-2 relative overflow-hidden bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl"
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-slate-400 font-semibold text-sm uppercase tracking-wider">Actuellement</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <h2 className="text-7xl font-display font-bold">
                    {Math.round(weather?.current.temperature_2m || 0)}°
                  </h2>
                  <span className="text-3xl text-slate-400 font-light">C</span>
                </div>
              </div>
              <div className="scale-[2.5] pr-8">
                {getWeatherIcon(weather?.current.weather_code || 0, !!weather?.current.is_day)}
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-6 mt-8 pt-8 border-t border-slate-800/50">
              <div className="flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-red-400" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Ressenti</p>
                  <p className="font-semibold">{Math.round(weather?.current.apparent_temperature || 0)}°</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="w-5 h-5 text-blue-300" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Vent</p>
                  <p className="font-semibold">{weather?.current.wind_speed_10m} km/h</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Humidité</p>
                  <p className="font-semibold">{weather?.current.relative_humidity_2m}%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Pression</p>
                  <p className="font-semibold">{weather?.current.pressure_msl} hPa</p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <div className="inline-flex items-center gap-2 bg-slate-800/80 px-4 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <p className="text-sm font-medium">{getWeatherDescription(weather?.current.weather_code || 0)}</p>
              </div>
            </div>
          </div>
          
          {/* Decorative background glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-500/10 blur-[100px] rounded-full"></div>
        </motion.section>

        {/* 7-Day Forecast */}
        <motion.section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold">Prévisions 7 jours</h3>
          </div>
          
          <div className="space-y-4">
            {weather?.daily.time.map((time, i) => {
              const isToday = i === 0;
              return (
                <div key={time} className={cn(
                  "flex items-center justify-between p-3 rounded-2xl transition-colors",
                  isToday ? "bg-white/5 border border-white/10" : "hover:bg-white/5"
                )}>
                  <div className="w-12">
                    <p className={cn(
                      "text-sm font-medium",
                      isToday ? "text-blue-400" : "text-slate-400"
                    )}>
                      {isToday ? 'Aujourd’hui' : format(new Date(time), 'eee', { locale: fr })}
                    </p>
                  </div>
                  <div className="flex-1 flex justify-center">
                    {getWeatherIcon(weather.daily.weather_code[i])}
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <span>{Math.round(weather.daily.temperature_2m_max[i])}°</span>
                    <span className="text-slate-500 font-medium">{Math.round(weather.daily.temperature_2m_min[i])}°</span>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="w-full mt-6 py-3 text-sm text-slate-400 font-medium flex items-center justify-center gap-1 hover:text-white transition-colors group">
            Voir plus de détails <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.section>

        {/* Dynamic Tip Card */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/20 rounded-3xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="bg-white/10 p-3 rounded-2xl">
              {weather?.current.precipitation && weather.current.precipitation > 0 ? (
                <CloudRain className="w-6 h-6 text-blue-300" />
              ) : weather?.current.is_day ? (
                <Sun className="w-6 h-6 text-yellow-300" />
              ) : (
                <CloudSun className="w-6 h-6 text-blue-200" />
              )}
            </div>
            <div>
              <h4 className="font-bold text-lg mb-1">Le conseil du jour</h4>
              <p className="text-slate-300 text-sm leading-relaxed">
                {weather?.current.precipitation && weather.current.precipitation > 0 
                  ? "Pensez à prendre un parapluie avant de sortir aujourd'hui ! Les averses sont au rendez-vous."
                  : weather?.current.temperature_2m && weather.current.temperature_2m > 25
                  ? "Il fait chaud aujourd'hui. N'oubliez pas de bien vous hydrater !"
                  : "Le temps est idéal pour une petite balade. Profitez bien de votre journée !"}
              </p>
            </div>
          </div>
        </motion.section>
      </div>
      
      <footer className="mt-12 text-center text-slate-600 text-xs">
        <p>Données fournies par Open-Meteo & OpenStreetMap • {new Date().getFullYear()}</p>
      </footer>
    </main>
  );
}
