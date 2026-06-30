import api from './api';

export interface OpeningHoursDay {
    open?: string;
    close?: string;
}

export interface ApiRestaurant {
    _id: string;
    name: string;
    address: {
        line1?: string;
        city?: string;
        postcode?: string;
        country?: string;
    };
    latitude?: number;
    longitude?: number;
    timezone?: string;
    phone?: string;
    email?: string;
    defaultBreakDuration?: number;
    openingHours?: {
        monday?: OpeningHoursDay;
        tuesday?: OpeningHoursDay;
        wednesday?: OpeningHoursDay;
        thursday?: OpeningHoursDay;
        friday?: OpeningHoursDay;
        saturday?: OpeningHoursDay;
        sunday?: OpeningHoursDay;
    };
    status: 'active' | 'inactive';
}

export const getRestaurants = async (): Promise<ApiRestaurant[]> => {
    const { data } = await api.get<ApiRestaurant[]>('/restaurants');
    return data;
};

export const getRestaurant = async (id: string): Promise<ApiRestaurant> => {
    const { data } = await api.get<ApiRestaurant>(`/restaurants/${id}`);
    return data;
};

export const createRestaurant = async (payload: Partial<ApiRestaurant>): Promise<ApiRestaurant> => {
    const { data } = await api.post<ApiRestaurant>('/restaurants', payload);
    return data;
};

export const updateRestaurant = async (id: string, payload: Partial<ApiRestaurant>): Promise<ApiRestaurant> => {
    const { data } = await api.put<ApiRestaurant>(`/restaurants/${id}`, payload);
    return data;
};

export const deleteRestaurant = async (id: string): Promise<void> => {
    await api.delete(`/restaurants/${id}`);
};
