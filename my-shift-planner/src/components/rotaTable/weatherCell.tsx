import React, { useEffect, useState } from "react";

// WMO weather codes -> emoji (Open-Meteo doesn't supply icons directly)
const WEATHER_CODE_MAP: Record<number, { icon: string; label: string }> = {
  0: { icon: "☀️", label: "Clear sky" },
  1: { icon: "🌤️", label: "Mainly clear" },
  2: { icon: "⛅", label: "Partly cloudy" },
  3: { icon: "☁️", label: "Overcast" },
  45: { icon: "🌫️", label: "Fog" },
  48: { icon: "🌫️", label: "Freezing fog" },
  51: { icon: "🌦️", label: "Light drizzle" },
  53: { icon: "🌦️", label: "Drizzle" },
  55: { icon: "🌦️", label: "Dense drizzle" },
  61: { icon: "🌧️", label: "Light rain" },
  63: { icon: "🌧️", label: "Rain" },
  65: { icon: "🌧️", label: "Heavy rain" },
  71: { icon: "🌨️", label: "Light snow" },
  73: { icon: "🌨️", label: "Snow" },
  75: { icon: "❄️", label: "Heavy snow" },
  80: { icon: "🌦️", label: "Rain showers" },
  81: { icon: "🌧️", label: "Rain showers" },
  82: { icon: "⛈️", label: "Violent rain showers" },
  95: { icon: "⛈️", label: "Thunderstorm" },
  96: { icon: "⛈️", label: "Thunderstorm with hail" },
  99: { icon: "⛈️", label: "Thunderstorm with hail" },
};

const DEFAULT_LAT = 51.5074; // London fallback if venue has no coordinates set
const DEFAULT_LON = -0.1278;

interface ForecastDay {
  maxTemp: number;
  weatherCode: number;
}

const forecastCache = new Map<string, Promise<Record<string, ForecastDay>>>();

function fetchForecast(lat: number, lon: number): Promise<Record<string, ForecastDay>> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (!forecastCache.has(key)) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,weathercode&timezone=auto&forecast_days=16`;
    const promise = fetch(url)
      .then(res => res.json())
      .then(data => {
        const byDate: Record<string, ForecastDay> = {};
        const dates: string[] = data?.daily?.time ?? [];
        const temps: number[] = data?.daily?.temperature_2m_max ?? [];
        const codes: number[] = data?.daily?.weathercode ?? [];
        dates.forEach((d, i) => {
          byDate[d] = { maxTemp: temps[i], weatherCode: codes[i] };
        });
        return byDate;
      });
    forecastCache.set(key, promise);
  }
  return forecastCache.get(key)!;
}

const WeatherCell: React.FC<{ date: Date; latitude?: number | null; longitude?: number | null }> = ({
  date, latitude, longitude,
}) => {
  const [forecast, setForecast] = useState<ForecastDay | null>(null);
  const [loading, setLoading] = useState(true);

  const lat = latitude ?? DEFAULT_LAT;
  const lon = longitude ?? DEFAULT_LON;

  useEffect(() => {
    setLoading(true);
    setForecast(null);
    const dateKey = date.toISOString().slice(0, 10);
    fetchForecast(lat, lon)
      .then(byDate => {
        setForecast(byDate[dateKey] ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [date, lat, lon]);

  if (loading) return <span>...</span>;
  if (!forecast) return <span style={{ fontSize: "1.2em" }} title="No forecast available">?</span>;

  const { icon, label } = WEATHER_CODE_MAP[forecast.weatherCode] ?? { icon: "?", label: "Unknown" };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: "0.9em" }} title={label}>
      <span style={{ fontSize: "1.5em", lineHeight: 1 }}>{icon}</span>
      <span>{Math.round(forecast.maxTemp)}°C</span>
    </div>
  );
};

export default WeatherCell;
