import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getUnavailabilities, createUnavailability, approveUnavailability, deleteUnavailability,
    ApiUnavailability,
} from '../services/unavailabilityService';

export const UNAVAILABILITY_KEY = ['unavailability'];

export const useUnavailabilities = (params?: {
    employee?: string;
    restaurant?: string;
    status?: string;
}) =>
    useQuery({
        queryKey: [...UNAVAILABILITY_KEY, params],
        queryFn: () => getUnavailabilities(params),
    });

export const useCreateUnavailability = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: Partial<ApiUnavailability>) => createUnavailability(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: UNAVAILABILITY_KEY }),
    });
};

export const useApproveUnavailability = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, action }: { id: string; action: 'approved' | 'rejected' }) =>
            approveUnavailability(id, action),
        onSuccess: () => qc.invalidateQueries({ queryKey: UNAVAILABILITY_KEY }),
    });
};

export const useDeleteUnavailability = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteUnavailability(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: UNAVAILABILITY_KEY }),
    });
};
