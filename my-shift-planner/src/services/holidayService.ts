import api from './api';

export interface HolidayRequest {
    _id: string;
    employee: { _id: string; firstName: string; lastName: string };
    restaurant: string;
    startDate: string;
    endDate: string;
    totalDays: number;
    type: 'annual' | 'sick' | 'unpaid';
    status: 'pending' | 'approved' | 'rejected';
    notes: string;
    managerNote: string;
    reviewedBy?: { _id: string; firstName: string; lastName: string };
    reviewedAt?: string;
    createdAt: string;
}

export interface HolidayBalance {
    entitlement: number;
    used: number;
    remaining: number;
    leaveYearStart: string;
    leaveYearEnd: string;
}

export const getHolidays = async (params: { restaurant?: string }): Promise<HolidayRequest[]> => {
    const { data } = await api.get<HolidayRequest[]>('/holidays', { params });
    return data;
};

export const getHolidayBalance = async (employeeId: string): Promise<HolidayBalance> => {
    const { data } = await api.get<HolidayBalance>(`/holidays/balance/${employeeId}`);
    return data;
};

export const requestHoliday = async (payload: {
    restaurant: string;
    startDate: string;
    endDate: string;
    type: string;
    notes: string;
}): Promise<HolidayRequest> => {
    const { data } = await api.post<HolidayRequest>('/holidays', payload);
    return data;
};

export const reviewHoliday = async (id: string, payload: { status: 'approved' | 'rejected'; managerNote?: string }): Promise<HolidayRequest> => {
    const { data } = await api.patch<HolidayRequest>(`/holidays/${id}/review`, payload);
    return data;
};

export const deleteHoliday = async (id: string): Promise<void> => {
    await api.delete(`/holidays/${id}`);
};
