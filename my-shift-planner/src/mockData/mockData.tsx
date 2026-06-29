import { Unavailability } from "../types/types";

// Roles master list
export const mockRoles = [
    { id: 1, name: "Manager", color: "#e3f0ff" }, // pale blue
    { id: 2, name: "Staff", color: "#eafbe7" },   // pale green
    { id: 3, name: "Chef", color: "#fff9e3" },    // pale yellow
];

// Employees reference roles by roleId (number)
export const mockEmployees = [
    { id: 1, name: "Alice Roland", roles: [1, 2], payrate: 20, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 2, name: "Bob Smith", roles: [2], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 3, name: "Charlie Tab", roles: [2], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 4, name: "David Roland", roles: [1, 2], payrate: 20, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 5, name: "Eve Avenue", roles: [2], payrate: 15, minHours: 16, profilePicture: "" },
    { id: 6, name: "Frank Marco", roles: [2], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 7, name: "Grace Teresea", roles: [1], payrate: 20, minHours: 16, profilePicture: "" },
    { id: 8, name: "Heidi", roles: [2], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 9, name: "Ivan", roles: [2], payrate: 15, minHours: 16, profilePicture: "" },
    { id: 10, name: "Judy", roles: [1], payrate: 20, minHours: 16, profilePicture: "" },
    { id: 11, name: "Karl", roles: [3, 2], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 12, name: "Liam", roles: [3], payrate: 15, minHours: 16, profilePicture: "" },
    { id: 13, name: "Mia", roles: [3], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
    { id: 14, name: "Nina", roles: [3], payrate: 15, minHours: 16, profilePicture: "" },
    { id: 15, name: "Oscar", roles: [3], payrate: 15, minHours: 16, profilePicture: "/assets/profile.jpg" },
];

// Shifts reference employeeRole by roleId (number)
export const mockShifts = [
    {
        id: 1,
        shiftDate: "2025-04-30",
        startTime: "09:00",
        endTime: "17:00",
        breakDuration: 30,
        notes: "Morning shift",
        employeeId: 1,
        employeeRole: 1, // Manager
    },
    {
        id: 2,
        shiftDate: "2025-04-27",
        startTime: "13:00",
        endTime: "21:00",
        breakDuration: 30,
        notes: "Afternoon shift",
        employeeId: 2,
        employeeRole: 2, // Staff
    },
    {
        id: 3,
        shiftDate: "2025-04-28",
        startTime: "08:00",
        endTime: "16:00",
        breakDuration: 45,
        notes: "Opening shift",
        employeeId: 3,
        employeeRole: 2,
    },
    {
        id: 4,
        shiftDate: "2025-04-29",
        startTime: "10:00",
        endTime: "18:00",
        breakDuration: 30,
        notes: "Midday shift",
        employeeId: 4,
        employeeRole: 1,
    },
    {
        id: 5,
        shiftDate: "2025-04-30",
        startTime: "14:00",
        endTime: "22:00",
        breakDuration: 30,
        notes: "Evening shift",
        employeeId: 5,
        employeeRole: 2,
    },
    {
        id: 6,
        shiftDate: "2025-05-01",
        startTime: "09:00",
        endTime: "17:00",
        breakDuration: 30,
        notes: "Morning shift",
        employeeId: 6,
        employeeRole: 2,
    },
    {
        id: 7,
        shiftDate: "2025-05-02",
        startTime: "13:00",
        endTime: "21:00",
        breakDuration: 30,
        notes: "Afternoon shift",
        employeeId: 7,
        employeeRole: 1,
    },
    {
        id: 8,
        shiftDate: "2025-05-03",
        startTime: "08:00",
        endTime: "16:00",
        breakDuration: 45,
        notes: "Opening shift",
        employeeId: 8,
        employeeRole: 2,
    },
    {
        id: 9,
        shiftDate: "2025-05-04",
        startTime: "10:00",
        endTime: "18:00",
        breakDuration: 30,
        notes: "Midday shift",
        employeeId: 9,
        employeeRole: 2,
    },
    {
        id: 10,
        shiftDate: "2025-05-05",
        startTime: "14:00",
        endTime: "22:00",
        breakDuration: 30,
        notes: "Evening shift",
        employeeId: 10,
        employeeRole: 1,
    },
    {
        id: 11,
        shiftDate: "2025-05-01",
        startTime: "09:00",
        endTime: "17:00",
        breakDuration: 30,
        notes: "Morning shift",
        employeeId: 11,
        employeeRole: 3, // Chef
    },
    {
        id: 12,
        shiftDate: "2025-05-02",
        startTime: "13:00",
        endTime: "21:00",
        breakDuration: 30,
        notes: "Afternoon shift",
        employeeId: 12,
        employeeRole: 3,
    },
    {
        id: 13,
        shiftDate: "2025-05-03",
        startTime: "08:00",
        endTime: "16:00",
        breakDuration: 45,
        notes: "Opening shift",
        employeeId: 13,
        employeeRole: 3,
    },
    {
        id: 14,
        shiftDate: "2025-05-04",
        startTime: "10:00",
        endTime: "18:00",
        breakDuration: 30,
        notes: "Midday shift",
        employeeId: 14,
        employeeRole: 3,
    },
    {
        id: 15,
        shiftDate: "2025-05-05",
        startTime: "14:00",
        endTime: "22:00",
        breakDuration: 30,
        notes: "Evening shift",
        employeeId: 15,
        employeeRole: 3,
    },
];
export const mockUnavailability: Unavailability[] = [
    { 
        employeeId: 1, 
        reason: "Holiday", 
        status: "approved", 
        requestedOn: "2025-04-01", 
        approvedOn: "2025-04-02", 
        approvedBy: "1", // Alice Roland (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Monday", time: "All Day" }, 
            { day: "Tuesday", time: "09:00-12:00" }
        ] 
    },
    { 
        employeeId: 2, 
        reason: "Request", 
        status: "pending", 
        requestedOn: "2025-04-03", 
        type: "recurring",
        unavailableDays: [
            { day: "Wednesday", time: "13:00-17:00" }
        ] 
    },
    { 
        employeeId: 3, 
        reason: "", 
        status: "approved", 
        requestedOn: "2025-04-04", 
        approvedOn: "2025-04-05", 
        approvedBy: "10", // Judy (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Thursday", time: "All Day" }, 
            { day: "Friday", time: "15:00-20:00" }
        ] 
    },
    { 
        employeeId: 4, 
        reason: "Holiday", 
        status: "approved", 
        requestedOn: "2025-04-06", 
        approvedOn: "2025-04-07", 
        approvedBy: "4", // David Roland (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Saturday", time: "All Day" }
        ] 
    },
    { 
        employeeId: 5, 
        reason: "Request", 
        status: "pending", 
        requestedOn: "2025-04-08", 
        type: "recurring",
        unavailableDays: [
            { day: "Sunday", time: "All Day" }, 
            { day: "Monday", time: "10:00-14:00" }
        ] 
    },
    { 
        employeeId: 6, 
        reason: "", 
        status: "approved", 
        requestedOn: "2025-04-09", 
        approvedOn: "2025-04-10", 
        approvedBy: "7", // Grace Teresea (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Tuesday", time: "08:00-11:00" }
        ] 
    },
    { 
        employeeId: 7, 
        reason: "Holiday", 
        status: "approved", 
        requestedOn: "2025-04-11", 
        approvedOn: "2025-04-12", 
        approvedBy: "1", // Alice Roland (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Wednesday", time: "All Day" }, 
            { day: "Thursday", time: "12:00-16:00" }
        ] 
    },
    { 
        employeeId: 8, 
        reason: "Request", 
        status: "pending", 
        requestedOn: "2025-04-13", 
        type: "recurring",
        unavailableDays: [
            { day: "Friday", time: "14:00-18:00" }
        ] 
    },
    { 
        employeeId: 9, 
        reason: "", 
        status: "approved", 
        requestedOn: "2025-04-14", 
        approvedOn: "2025-04-15", 
        approvedBy: "4", // David Roland (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Saturday", time: "All Day" }
        ] 
    },
    { 
        employeeId: 10, 
        reason: "Holiday", 
        status: "approved", 
        requestedOn: "2025-04-16", 
        approvedOn: "2025-04-17", 
        approvedBy: "10", // Judy (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Sunday", time: "All Day" }, 
            { day: "Monday", time: "09:00-13:00" }
        ] 
    },
    { 
        employeeId: 11, 
        reason: "Request", 
        status: "pending", 
        requestedOn: "2025-04-18", 
        type: "recurring",
        unavailableDays: [
            { day: "Tuesday", time: "07:00-10:00" }
        ] 
    },
    { 
        employeeId: 12, 
        reason: "", 
        status: "approved", 
        requestedOn: "2025-04-19", 
        approvedOn: "2025-04-20", 
        approvedBy: "7", // Grace Teresea (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Wednesday", time: "All Day" }, 
            { day: "Thursday", time: "11:00-15:00" }
        ] 
    },
    { 
        employeeId: 13, 
        reason: "Holiday", 
        status: "approved", 
        requestedOn: "2025-04-21", 
        approvedOn: "2025-04-22", 
        approvedBy: "1", // Alice Roland (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Friday", time: "16:00-20:00" }
        ] 
    },
    { 
        employeeId: 14, 
        reason: "Request", 
        status: "pending", 
        requestedOn: "2025-04-23", 
        type: "recurring",
        unavailableDays: [
            { day: "Saturday", time: "All Day" }
        ] 
    },
    { 
        employeeId: 15, 
        reason: "", 
        status: "approved", 
        requestedOn: "2025-04-24", 
        approvedOn: "2025-04-25", 
        approvedBy: "10", // Judy (Manager)
        type: "recurring",
        unavailableDays: [
            { day: "Sunday", time: "All Day" }, 
            { day: "Monday", time: "08:00-12:00" }
        ] 
    },
    // One-off unavailability examples
    { 
        employeeId: 1,
        reason: "Doctor appointment",
        status: "approved",
        requestedOn: "2025-04-15",
        approvedOn: "2025-04-16",
        approvedBy: "1", // Alice Roland (Manager)
        type: "one-off",
        date: "2025-05-03",
        time: "AM"
    },
    {
        employeeId: 2,
        reason: "Family event",
        status: "pending",
        requestedOn: "2025-04-20",
        type: "one-off",
        date: "2025-05-05",
        time: "PM"
    },
    {
        employeeId: 3,
        reason: "Sick leave",
        status: "approved",
        requestedOn: "2025-04-22",
        approvedOn: "2025-04-23",
        approvedBy: "10", // Judy (Manager)
        type: "one-off",
        date: "2025-05-07"
    },
    {
        employeeId: 4,
        reason: "Holiday",
        status: "approved",
        requestedOn: "2025-04-25",
        approvedOn: "2025-04-26",
        approvedBy: "4", // David Roland (Manager)
        type: "one-off",
        dateRange: { from: "2025-05-10", to: "2025-05-15" }
    },
    {
        employeeId: 5,
        reason: "Personal",
        status: "pending",
        requestedOn: "2025-04-28",
        type: "one-off",
        date: "2025-05-12",
        time: "AM"
    }
];