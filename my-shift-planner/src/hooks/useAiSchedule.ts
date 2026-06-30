import { useMutation } from '@tanstack/react-query';
import { suggestSchedule, AiScheduleResponse } from '../services/aiScheduleService';

export const useAiSchedule = () =>
    useMutation<AiScheduleResponse, Error, { restaurant: string; weekStart: string }>({
        mutationFn: suggestSchedule,
    });
