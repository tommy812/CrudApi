export interface Role {
    id: string | number;
    name: string;
    color?: string;
}

export interface Employee {
    id: string | number;
    name: string;
    roles: (string | number)[];
    payrate: number;
    minHours: number;
    profilePicture: string;
    status?: string;
}

export interface Unavailability {
    _id?: string;
    employeeId: string | number;
    reason: string;
    status: string;
    requestedOn: string;
    approvedOn?: string;
    approvedBy?: string;
    type: 'recurring' | 'one-off';
    unavailableDays?: { day: string; time: string }[];
    date?: string;
    dateRange?: { from: string; to: string };
    time?: string;
}

export interface Shift {
    id: string | number;
    shiftDate: string;
    startTime: string;
    endTime: string;
    breakDuration: number;
    notes?: string;
    employeeId: string | number;
    employeeName?: string;
    employeeRole?: string | number;
    status?: 'draft' | 'published';
    isNew?: boolean;
    originalEmployeeId?: string | number;
    originalShiftDate?: string;
    originalStartTime?: string;
}
