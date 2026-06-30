import api from './api';

export interface ApiShift {
    _id: string;
    employee: { _id: string; firstName: string; middleName?: string; lastName: string; profilePicture?: string };
    restaurant: { _id: string; name: string };
    jobRole?: { _id: string; name: string; color: string };
    shiftDate: string;
    startTime: string;
    endTime: string;
    breakDuration: number;
    notes?: string;
    status: 'draft' | 'published';
}

export type CreateShiftPayload = {
    employee: string;
    restaurant: string;
    jobRole?: string;
    shiftDate: string;
    startTime: string;
    endTime: string;
    breakDuration?: number;
    notes?: string;
};

export const getShifts = async (params: {
    restaurant?: string;
    weekStart?: string;
    weekEnd?: string;
    employee?: string;
}): Promise<ApiShift[]> => {
    const { data } = await api.get<ApiShift[]>('/shifts', { params });
    return data;
};

export const createShift = async (payload: CreateShiftPayload): Promise<ApiShift> => {
    const { data } = await api.post<ApiShift>('/shifts', payload);
    return data;
};

export const createShiftsBulk = async (payload: CreateShiftPayload[]): Promise<void> => {
    await api.post('/shifts/bulk', payload);
};

export const updateShift = async (id: string, payload: Partial<CreateShiftPayload>): Promise<ApiShift> => {
    const { data } = await api.put<ApiShift>(`/shifts/${id}`, payload);
    return data;
};

export const publishShifts = async (params: {
    restaurant: string;
    weekStart: string;
    weekEnd: string;
}): Promise<void> => {
    await api.patch('/shifts/publish', params);
};

export const deleteShift = async (id: string): Promise<void> => {
    await api.delete(`/shifts/${id}`);
};

export const deleteWeekShifts = async (params: {
    restaurant: string;
    weekStart: string;
    weekEnd: string;
}): Promise<void> => {
    await api.delete('/shifts/week', { data: params });
};
