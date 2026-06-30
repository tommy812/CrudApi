import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    getEmployees, getEmployee, createEmployee, updateEmployee, deactivateEmployee,
    CreateEmployeePayload, ApiEmployee,
} from '../services/employeeService';

export const EMPLOYEES_KEY = ['employees'];

export const useEmployees = () =>
    useQuery({ queryKey: EMPLOYEES_KEY, queryFn: getEmployees });

export const useEmployee = (id: string) =>
    useQuery({
        queryKey: [...EMPLOYEES_KEY, id],
        queryFn: () => getEmployee(id),
        enabled: !!id,
    });

export const useCreateEmployee = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: Partial<CreateEmployeePayload>) => createEmployee(payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: EMPLOYEES_KEY }),
    });
};

export const useUpdateEmployee = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<ApiEmployee> }) =>
            updateEmployee(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: EMPLOYEES_KEY }),
    });
};

export const useDeactivateEmployee = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deactivateEmployee(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: EMPLOYEES_KEY }),
    });
};
