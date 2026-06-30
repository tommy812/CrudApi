import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getRestaurants, getRestaurant, createRestaurant, updateRestaurant, deleteRestaurant, ApiRestaurant } from '../services/restaurantService';

export const RESTAURANTS_KEY = ['restaurants'];

export const useRestaurants = () =>
    useQuery({ queryKey: RESTAURANTS_KEY, queryFn: getRestaurants });

export const useRestaurant = (id: string) =>
    useQuery({
        queryKey: [...RESTAURANTS_KEY, id],
        queryFn: () => getRestaurant(id),
        enabled: !!id,
    });

export const useCreateRestaurant = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: Partial<ApiRestaurant>) => createRestaurant(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: RESTAURANTS_KEY }),
    });
};

export const useUpdateRestaurant = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<ApiRestaurant> }) =>
            updateRestaurant(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: RESTAURANTS_KEY }),
    });
};

export const useDeleteRestaurant = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteRestaurant(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: RESTAURANTS_KEY }),
    });
};
