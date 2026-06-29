import React, { useEffect, useState } from "react";

const API_KEY = "2febe00b499da367ca4f9785a3f7b823";

function getClosestForecast(list: any[], targetDate: Date) {
  let minDiff = Infinity;
  let closest = null;
  for (const item of list) {
    const forecastDate = new Date(item.dt_txt);
    const diff = Math.abs(forecastDate.getTime() - targetDate.getTime());
    if (diff < minDiff) {
      minDiff = diff;
      closest = item;
    }
  }
  return closest;
}

const WeatherCell: React.FC<{ date: Date }> = ({ date }) => {
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setForecast(null);
    fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=51.5074&lon=-0.1278&units=metric&appid=${API_KEY}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data && data.list) {
          const closest = getClosestForecast(data.list, date);
          setForecast(closest);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [date]);

  if (loading) return <span>...</span>;
  if (!forecast || !forecast.weather) return <span style={{fontSize: "1.2em"}} title="No forecast available">?</span>;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: "0.9em" }}>
      <img
        src={`https://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png`}
        alt={forecast.weather[0].description}
        style={{ width: 32, height: 32 }}
      />
      <span>{Math.round(forecast.main.temp)}°C</span>
    </div>
  );
};

export default WeatherCell;