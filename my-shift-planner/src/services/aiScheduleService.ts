import api from './api';

export interface AiSuggestedShift {
    employeeId: string;
    employeeName: string;
    shiftDate: string;
    startTime: string;
    endTime: string;
    notes: string;
}

export interface AiScheduleResponse {
    reasoning: string;
    shifts: AiSuggestedShift[];
}

export const suggestSchedule = async (params: {
    restaurant: string;
    weekStart: string;
}): Promise<AiScheduleResponse> => {
    const { data } = await api.post<AiScheduleResponse>('/ai-schedule', params);
    return data;
};
