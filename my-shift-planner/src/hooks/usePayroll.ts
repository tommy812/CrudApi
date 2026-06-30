import { useQuery, useMutation } from '@tanstack/react-query';
import { getPayrollSummary, downloadPayrollCSV } from '../services/payrollService';
import { format } from 'date-fns';

export const usePayrollSummary = (params: {
    restaurant: string;
    weekStart: Date;
    weekEnd: Date;
}) => {
    const { restaurant, weekStart, weekEnd } = params;
    return useQuery({
        queryKey: ['payroll', restaurant, weekStart.toISOString()],
        queryFn: () =>
            getPayrollSummary({
                restaurant,
                weekStart: format(weekStart, 'yyyy-MM-dd'),
                weekEnd:   format(weekEnd,   'yyyy-MM-dd'),
            }),
        enabled: !!restaurant,
    });
};

export const useDownloadPayrollCSV = () =>
    useMutation({
        mutationFn: (params: { restaurant: string; weekStart: string; weekEnd: string }) =>
            downloadPayrollCSV(params),
    });
