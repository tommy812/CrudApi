import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getHolidays, getHolidayBalance, requestHoliday, reviewHoliday, deleteHoliday,
    HolidayRequest, HolidayBalance,
} from '../services/holidayService';

export const useHolidays = (params: { restaurant?: string }) =>
    useQuery<HolidayRequest[]>({
        queryKey: ['holidays', params],
        queryFn: () => getHolidays(params),
        enabled: true,
    });

export const useHolidayBalance = (employeeId: string) =>
    useQuery<HolidayBalance>({
        queryKey: ['holiday-balance', employeeId],
        queryFn: () => getHolidayBalance(employeeId),
        enabled: !!employeeId,
    });

export const useRequestHoliday = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: requestHoliday,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['holidays'] }),
    });
};

export const useReviewHoliday = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: { status: 'approved' | 'rejected'; managerNote?: string } }) =>
            reviewHoliday(id, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['holidays'] });
            qc.invalidateQueries({ queryKey: ['holiday-balance'] });
        },
    });
};

export const useDeleteHoliday = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: deleteHoliday,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['holidays'] }),
    });
};
