import api from './api';

export interface PayrollRow {
    employeeId: string;
    name: string;
    payrate: number;
    totalHours: number;
    totalPay: number;
    shifts: {
        date: string;
        startTime: string;
        endTime: string;
        breakDuration: number;
        hours: number;
        role: string;
    }[];
}

export interface PayrollSummary {
    weekStart: string;
    weekEnd: string;
    rows: PayrollRow[];
}

export const getPayrollSummary = async (params: {
    restaurant: string;
    weekStart: string;
    weekEnd: string;
}): Promise<PayrollSummary> => {
    const { data } = await api.get<PayrollSummary>('/payroll', { params });
    return data;
};

export const downloadPayrollCSV = async (params: {
    restaurant: string;
    weekStart: string;
    weekEnd: string;
}): Promise<void> => {
    const response = await api.get('/payroll/csv', {
        params,
        responseType: 'blob',
    });
    const url = URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `payroll_${params.weekStart}_${params.weekEnd}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};
