export interface Role {
    id: number;
    name: string;
    color?: string;
}
export interface Employee {
    id: string | number;
    name: string;
    roles: number[];
    payrate: number;
    minHours: number;
    profilePicture: string;
}

export interface Unavailability {
    employeeId: string | number;
    reason: string;
    status: string;
    requestedOn: string;
    approvedOn?: string;
    approvedBy?: string;
    type: "recurring" | "one-off";
    // For recurring
    unavailableDays?: {
        day: string;   // e.g. "Monday"
        time: string;  // e.g. "AM"
    }[];
    // For one-off
    date?: string; // e.g. "2024-05-10"
    dateRange?: { from: string; to: string }; // optional, for multi-day one-off
    time?: string; // e.g. "AM"
}

export interface Shift {
    id: number;
    shiftDate: string;
    startTime: string;
    endTime: string;
    breakDuration: number;
    notes?: string;
    employeeId: string | number;
    employeeName?: string;
    employeeRole?: number;
    isNew?: boolean;
    originalEmployeeId?: string | number;
    originalShiftDate?: string;
    originalStartTime?: string;
}