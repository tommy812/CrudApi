import api from './api';

export interface SwapShift {
    _id: string;
    shiftDate: string;
    startTime: string;
    endTime: string;
    jobRole?: { name: string };
}

export interface ShiftSwap {
    _id: string;
    requesterShift: SwapShift;
    requesterEmployee: { _id: string; firstName: string; lastName: string };
    targetShift: SwapShift;
    targetEmployee: { _id: string; firstName: string; lastName: string };
    restaurant: string;
    status: 'pending_target' | 'pending_manager' | 'approved' | 'rejected';
    requesterNote: string;
    targetNote: string;
    managerNote: string;
    reviewedBy?: { _id: string; firstName: string; lastName: string };
    reviewedAt?: string;
    createdAt: string;
}

export const getSwaps = async (params: { restaurant?: string }): Promise<ShiftSwap[]> => {
    const { data } = await api.get<ShiftSwap[]>('/shift-swaps', { params });
    return data;
};

export const requestSwap = async (payload: {
    requesterShiftId: string;
    targetShiftId: string;
    requesterNote: string;
}): Promise<ShiftSwap> => {
    const { data } = await api.post<ShiftSwap>('/shift-swaps', payload);
    return data;
};

export const respondSwap = async (id: string, payload: { accept: boolean; targetNote?: string }): Promise<ShiftSwap> => {
    const { data } = await api.patch<ShiftSwap>(`/shift-swaps/${id}/respond`, payload);
    return data;
};

export const reviewSwap = async (id: string, payload: { approve: boolean; managerNote?: string }): Promise<ShiftSwap> => {
    const { data } = await api.patch<ShiftSwap>(`/shift-swaps/${id}/review`, payload);
    return data;
};
