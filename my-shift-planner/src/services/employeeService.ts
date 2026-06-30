import api from './api';

export interface ApiEmployee {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
    authRole: string;
    jobRoles: { _id: string; name: string; color: string }[];
    restaurants: { _id: string; name: string; address?: { city: string } }[];
    payrate: number;
    minHoursPerWeek: number;
    maxHoursPerWeek: number;
    hireDate?: string;
    status: 'active' | 'inactive';
    profilePicture?: string;
    emergencyContact?: { name: string; phone: string; relation: string };
}

export type CreateEmployeePayload = Omit<ApiEmployee, '_id'> & { password?: string };

export const getEmployees = async (): Promise<ApiEmployee[]> => {
    const { data } = await api.get<ApiEmployee[]>('/users');
    return data;
};

export const getEmployee = async (id: string): Promise<ApiEmployee> => {
    const { data } = await api.get<ApiEmployee>(`/users/${id}`);
    return data;
};

export const createEmployee = async (payload: Partial<CreateEmployeePayload>): Promise<ApiEmployee> => {
    const { data } = await api.post<ApiEmployee>('/users', payload);
    return data;
};

export const updateEmployee = async (id: string, payload: Partial<ApiEmployee>): Promise<ApiEmployee> => {
    const { data } = await api.put<ApiEmployee>(`/users/${id}`, payload);
    return data;
};

export const deactivateEmployee = async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
};
