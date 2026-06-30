import api from './api';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthUser {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    authRole: 'superadmin' | 'manager' | 'staff';
    jobRoles: { _id: string; name: string; color: string }[];
    restaurants: { _id: string; name: string }[];
    profilePicture?: string;
    status: 'active' | 'inactive';
}

export interface AuthResponse {
    token: string;
    user: AuthUser;
}

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/login', credentials);
    return data;
};

export const getMe = async (): Promise<AuthUser> => {
    const { data } = await api.get<AuthUser>('/auth/me');
    return data;
};

export const changePassword = async (currentPassword: string, newPassword: string) => {
    const { data } = await api.patch('/auth/change-password', { currentPassword, newPassword });
    return data;
};

export const setup = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/auth/setup', payload);
    return data;
};
