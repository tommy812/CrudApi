import api from './api';

export interface ApiUnavailability {
    _id: string;
    employee: { _id: string; firstName: string; lastName: string; profilePicture?: string };
    restaurant?: string;
    type: 'recurring' | 'one-off';
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    requestedOn: string;
    approvedOn?: string;
    approvedBy?: { _id: string; firstName: string; lastName: string };
    unavailableDays?: { day: string; time: string }[];
    date?: string;
    dateRange?: { from: string; to: string };
    time?: string;
}

export const getUnavailabilities = async (params?: {
    employee?: string;
    restaurant?: string;
    status?: string;
}): Promise<ApiUnavailability[]> => {
    const { data } = await api.get<ApiUnavailability[]>('/unavailability', { params });
    return data;
};

export const createUnavailability = async (
    payload: Partial<ApiUnavailability>
): Promise<ApiUnavailability> => {
    const { data } = await api.post<ApiUnavailability>('/unavailability', payload);
    return data;
};

export const approveUnavailability = async (
    id: string,
    action: 'approved' | 'rejected'
): Promise<ApiUnavailability> => {
    const { data } = await api.patch<ApiUnavailability>(`/unavailability/${id}/approve`, { action });
    return data;
};

export const deleteUnavailability = async (id: string): Promise<void> => {
    await api.delete(`/unavailability/${id}`);
};
