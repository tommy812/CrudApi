import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getShifts, createShift, createShiftsBulk, updateShift,
    publishShifts, deleteShift, deleteWeekShifts,
    CreateShiftPayload,
} from '../services/shiftService';
import { format } from 'date-fns';

export const SHIFTS_KEY = ['shifts'];

export const useShifts = (params: {
    restaurant?: string;
    weekStart?: Date;
    weekEnd?: Date;
    employee?: string;
}) => {
    const { restaurant, weekStart, weekEnd, employee } = params;
    return useQuery({
        queryKey: [...SHIFTS_KEY, restaurant, weekStart?.toISOString(), weekEnd?.toISOString()],
        queryFn: () =>
            getShifts({
                restaurant,
                weekStart: weekStart ? format(weekStart, 'yyyy-MM-dd') : undefined,
                weekEnd:   weekEnd   ? format(weekEnd,   'yyyy-MM-dd') : undefined,
                employee,
            }),
        enabled: !!restaurant,
    });
};

export const useCreateShift = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateShiftPayload) => createShift(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: SHIFTS_KEY }),
    });
};

export const useCreateShiftsBulk = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateShiftPayload[]) => createShiftsBulk(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: SHIFTS_KEY }),
    });
};

export const useUpdateShift = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateShiftPayload> }) =>
            updateShift(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: SHIFTS_KEY }),
    });
};

export const usePublishShifts = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: publishShifts,
        onSuccess: () => qc.invalidateQueries({ queryKey: SHIFTS_KEY }),
    });
};

export const useDeleteShift = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteShift(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: SHIFTS_KEY }),
    });
};

export const useDeleteWeekShifts = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: deleteWeekShifts,
        onSuccess: () => qc.invalidateQueries({ queryKey: SHIFTS_KEY }),
    });
};
