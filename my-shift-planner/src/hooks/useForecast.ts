import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getForecast, saveForecast, Forecast } from '../services/forecastService';

export const useForecast = (restaurant?: string, weekStartDate?: string) =>
    useQuery<Forecast>({
        queryKey: ['forecast', restaurant, weekStartDate],
        queryFn: () => getForecast(restaurant!, weekStartDate!),
        enabled: !!restaurant && !!weekStartDate,
    });

export const useSaveForecast = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: saveForecast,
        onSuccess: (data) => {
            qc.invalidateQueries({ queryKey: ['forecast', data.restaurant, data.weekStartDate] });
        },
    });
};
