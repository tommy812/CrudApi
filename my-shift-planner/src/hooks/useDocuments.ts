import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getDocuments, uploadDocument, deleteDocument } from '../services/documentService';

export const DOCUMENTS_KEY = ['documents'];

export const useDocuments = (params?: { employee?: string; restaurant?: string }) =>
    useQuery({
        queryKey: [...DOCUMENTS_KEY, params],
        queryFn: () => getDocuments(params),
        enabled: !!params?.employee,
    });

export const useUploadDocument = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (formData: FormData) => uploadDocument(formData),
        onSuccess: () => qc.invalidateQueries({ queryKey: DOCUMENTS_KEY }),
    });
};

export const useDeleteDocument = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteDocument(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: DOCUMENTS_KEY }),
    });
};
