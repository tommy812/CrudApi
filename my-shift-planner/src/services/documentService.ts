import api from './api';

export interface ApiDocument {
    _id: string;
    employee: string;
    restaurant?: string | null;
    uploadedBy: { _id: string; firstName: string; lastName: string } | string;
    name: string;
    type: 'contract' | 'visa' | 'certificate' | 'id' | 'other';
    filename: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    expiresAt?: string | null;
    notes?: string;
    createdAt: string;
}

export const getDocuments = async (params?: { employee?: string; restaurant?: string }): Promise<ApiDocument[]> => {
    const { data } = await api.get<ApiDocument[]>('/documents', { params });
    return data;
};

export const uploadDocument = async (formData: FormData): Promise<ApiDocument> => {
    const { data } = await api.post<ApiDocument>('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
};

export const deleteDocument = async (id: string): Promise<void> => {
    await api.delete(`/documents/${id}`);
};

export const getDocumentUrl = (filename: string): string => {
    const base = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api$/, '');
    return `${base}/uploads/${filename}`;
};
