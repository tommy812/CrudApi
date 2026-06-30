import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSwaps, requestSwap, respondSwap, reviewSwap, ShiftSwap } from '../services/shiftSwapService';

export const useShiftSwaps = (params: { restaurant?: string }) =>
    useQuery<ShiftSwap[]>({
        queryKey: ['shift-swaps', params],
        queryFn: () => getSwaps(params),
    });

export const useRequestSwap = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: requestSwap,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['shift-swaps'] }),
    });
};

export const useRespondSwap = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: { accept: boolean; targetNote?: string } }) =>
            respondSwap(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['shift-swaps'] }),
    });
};

export const useReviewSwap = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: { approve: boolean; managerNote?: string } }) =>
            reviewSwap(id, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['shift-swaps'] });
            qc.invalidateQueries({ queryKey: ['shifts'] });
        },
    });
};
