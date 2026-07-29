import type { ReactNode } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';

export interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    pressure_msl: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
  };
}

export interface LocationInfo {
  city: string;
  country?: string;
  lat: number;
  lon: number;
}

export interface GeoResult {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

const DESCRIPTIONS: Record<number, string> = {
  0: 'Ciel dégagé',
  1: 'Plutôt dégagé',
  2: 'Partiellement nuageux',
  3: 'Couvert',
  45: 'Brouillard',
  48: 'Brouillard givrant',
  51: 'Bruine légère',
  53: 'Bruine modérée',
  55: 'Bruine dense',
  56: 'Bruine verglaçante',
  57: 'Bruine verglaçante dense',
  61: 'Pluie faible',
  63: 'Pluie modérée',
  65: 'Pluie forte',
  66: 'Pluie verglaçante',
  67: 'Pluie verglaçante forte',
  71: 'Neige faible',
  73: 'Neige modérée',
  75: 'Neige forte',
  77: 'Grains de neige',
  80: 'Averses légères',
  81: 'Averses modérées',
  82: 'Averses violentes',
  85: 'Averses de neige',
  86: 'Fortes averses de neige',
  95: 'Orage',
  96: 'Orage avec grêle',
  99: 'Orage violent avec grêle',
};

export function getWeatherDescription(code: number): string {
  return DESCRIPTIONS[code] ?? 'Conditions variables';
}

export function getWeatherIcon(
  code: number,
  isDay = true,
  className = 'w-6 h-6'
): ReactNode {
  if (code === 0) {
    return isDay
      ? <Sun className={`text-amber-300 ${className}`} />
      : <Moon className={`text-sky-200 ${className}`} />;
  }
  if (code >= 1 && code <= 3) {
    return isDay
      ? <CloudSun className={`text-amber-200 ${className}`} />
      : <Cloud className={`text-slate-300 ${className}`} />;
  }
  if (code >= 45 && code <= 48) {
    return <CloudFog className={`text-slate-400 ${className}`} />;
  }
  if (code >= 51 && code <= 57) {
    return <CloudDrizzle className={`text-sky-300 ${className}`} />;
  }
  if (code >= 61 && code <= 67) {
    return <CloudRain className={`text-sky-400 ${className}`} />;
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return <CloudSnow className={`text-sky-100 ${className}`} />;
  }
  if (code >= 80 && code <= 82) {
    return <CloudRain className={`text-blue-400 ${className}`} />;
  }
  if (code >= 95) {
    return <CloudLightning className={`text-violet-300 ${className}`} />;
  }
  return <Cloud className={`text-slate-400 ${className}`} />;
}

export type Atmosphere =
  | 'clear-day'
  | 'clear-night'
  | 'cloudy'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'fog';

export function getAtmosphere(code: number, isDay: boolean): Atmosphere {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 45 && code <= 48) return 'fog';
  if (code >= 2) return 'cloudy';
  return isDay ? 'clear-day' : 'clear-night';
}

export const ATMOSPHERE_STYLES: Record<
  Atmosphere,
  { gradient: string; orbA: string; orbB: string; accent: string }
> = {
  'clear-day': {
    gradient: 'from-[#163a5f] via-[#2f6f8f] to-[#0b1c2e]',
    orbA: 'bg-amber-300/25',
    orbB: 'bg-sky-400/20',
    accent: 'text-amber-200',
  },
  'clear-night': {
    gradient: 'from-[#081018] via-[#142033] to-[#05090f]',
    orbA: 'bg-sky-300/15',
    orbB: 'bg-indigo-400/10',
    accent: 'text-sky-200',
  },
  cloudy: {
    gradient: 'from-[#1a2433] via-[#2c3a4d] to-[#0d131c]',
    orbA: 'bg-slate-300/15',
    orbB: 'bg-sky-500/10',
    accent: 'text-slate-200',
  },
  rain: {
    gradient: 'from-[#0d2238] via-[#1b3f5c] to-[#071420]',
    orbA: 'bg-cyan-400/20',
    orbB: 'bg-blue-600/15',
    accent: 'text-cyan-200',
  },
  snow: {
    gradient: 'from-[#1c2838] via-[#3a4a5c] to-[#101820]',
    orbA: 'bg-white/15',
    orbB: 'bg-sky-200/10',
    accent: 'text-sky-100',
  },
  storm: {
    gradient: 'from-[#15141f] via-[#2a2740] to-[#0a0912]',
    orbA: 'bg-amber-200/10',
    orbB: 'bg-slate-400/15',
    accent: 'text-amber-100',
  },
  fog: {
    gradient: 'from-[#2a3138] via-[#44505a] to-[#151a1f]',
    orbA: 'bg-white/10',
    orbB: 'bg-slate-400/10',
    accent: 'text-slate-200',
  },
};

export function getDailyTip(code: number, temp: number, precip: number): string {
  if (code >= 95) {
    return 'Orages annoncés : restez à l’abri et évitez les espaces ouverts.';
  }
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
    return 'Chaussées potentiellement glissantes. Prévoyez des vêtements chauds.';
  }
  if (precip > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return 'Prenez un parapluie avant de sortir — des averses sont possibles.';
  }
  if (temp >= 30) {
    return 'Fortes chaleurs : hydratez-vous régulièrement et évitez le plein soleil.';
  }
  if (temp >= 25) {
    return 'Il fait chaud aujourd’hui. N’oubliez pas de bien vous hydrater.';
  }
  if (temp <= 0) {
    return 'Températures négatives : couvrez-vous bien et méfiez-vous du verglas.';
  }
  if (temp <= 8) {
    return 'Frais dehors : un bon manteau et une écharpe seront vos alliés.';
  }
  if (code === 0 || code === 1) {
    return 'Ciel dégagé — idéal pour une balade ou une pause en extérieur.';
  }
  return 'Conditions agréables. Profitez bien de votre journée !';
}

export function windDirectionLabel(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const index = Math.round(degrees / 45) % 8;
  return dirs[index];
}

export function buildForecastUrl(lat: number, lon: number): string {
  const current =
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl';
  const hourly = 'temperature_2m,weather_code,precipitation_probability';
  const daily =
    'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max';
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=${current}&hourly=${hourly}&daily=${daily}&timezone=auto&forecast_days=7`;
}
