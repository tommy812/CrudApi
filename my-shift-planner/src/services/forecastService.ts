import api from './api';

export interface ForecastDay {
    date: string;          // YYYY-MM-DD
    salesForecast: number;
    covers: number;
    notes: string;
}

export interface Forecast {
    _id?: string;
    restaurant: string;
    weekStartDate: string; // YYYY-MM-DD (Monday)
    days: ForecastDay[];
}

export const getForecast = async (restaurant: string, weekStartDate: string): Promise<Forecast> => {
    const { data } = await api.get<Forecast>('/forecasts', { params: { restaurant, weekStartDate } });
    return data;
};

export const saveForecast = async (payload: Forecast): Promise<Forecast> => {
    const { data } = await api.post<Forecast>('/forecasts', payload);
    return data;
};
