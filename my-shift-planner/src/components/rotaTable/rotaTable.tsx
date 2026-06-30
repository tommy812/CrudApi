import React, { useState, useMemo, useEffect } from "react";
import { format, addDays, isWithinInterval, parseISO } from "date-fns";
import "./rotaTable.scss";
import ShiftModal from "./shiftModal";
import { Employee, Unavailability, Shift, Role } from "../../types/types";
import WeatherCell from "./weatherCell";
import UnavailabilityPopover from "./UnavailabilityPopover"; // <-- at the top of your file
import StaffDistributionChart from "./StaffDistributionChart"; // <-- Add this import
import { Typography, Box, Chip, LinearProgress, Tooltip, Stack } from "@mui/material";
import { FilterList as FilterIcon, AccessTime as TimeIcon, Warning as WarningIcon, CheckCircle as CheckIcon, Info as InfoIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useRestaurantContext } from "../../context/RestaurantContext";

// Search and filter events from DashboardLayout
const SEARCH_EVENT = 'rota-search';
const FILTER_ROLE_EVENT = 'rota-filter-role';
const FILTER_UNAVAILABILITY_EVENT = 'rota-filter-unavailability';

interface ShiftPlannerTableProps {
    employees: Employee[];
    shifts: Shift[];
    unavailability: Unavailability[];
    startDate: Date;
    days: number;
    onAddShift: (shift: Shift) => void;
    onEditShift: (shift: Shift) => void;
    onRemoveShift: (shift: Shift) => void;
    onPublish: (shifts: Shift[]) => void;
    roles: Role[];
}

function getUnavailabilityForDate(
    unavailabilities: Unavailability[],
    empId: string | number,
    date: Date
): Unavailability | null {
    const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
    const dateStr = date.toISOString().slice(0, 10);

    for (const ua of unavailabilities) {
        if (ua.employeeId !== empId) continue;

        if (ua.type === "recurring" && ua.unavailableDays) {
            if (ua.unavailableDays.some((d) => d.day === weekday)) {
                return ua;
            }
        }
        if (ua.type === "one-off") {
            if (ua.date && ua.date === dateStr) return ua;
            if (
                ua.dateRange &&
                dateStr >= ua.dateRange.from &&
                dateStr <= ua.dateRange.to
            )
                return ua;
        }
    }
    return null;
}

const ShiftPlannerTable: React.FC<ShiftPlannerTableProps> = ({
    employees = [],
    shifts = [],
    unavailability = [],
    startDate = new Date(),
    days = 7,
    onAddShift,
    onEditShift,
    onRemoveShift,
    onPublish,
    roles = [],
}) => {
    const navigate = useNavigate();
    const { activeRestaurant } = useRestaurantContext();
    const [collapsedRoles, setCollapsedRoles] = useState<number[]>([]);
    const [isModalOpen, setIsModalOpen] = useState<any>(null);
    const [modalData, setModalData] = useState<Shift | null>(null);
    const [unavailabilityData, setUnavailabilityData] = useState<Unavailability[]>(unavailability);
    const [hiddenUnavailabilities, setHiddenUnavailabilities] = useState<string[]>([]);
    
    // Search and filter states
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [roleFilter, setRoleFilter] = useState<string>('all');
    const [hideRejectedUnavailability, setHideRejectedUnavailability] = useState<boolean>(false);

    // Event listeners for search and filters
    useEffect(() => {
        const handleSearch = (event: CustomEvent) => {
            setSearchTerm(event.detail);
        };

        const handleRoleFilter = (event: CustomEvent) => {
            setRoleFilter(event.detail);
        };

        const handleUnavailabilityFilter = (event: CustomEvent) => {
            setHideRejectedUnavailability(event.detail);
        };

        // Add event listeners
        document.addEventListener(SEARCH_EVENT, handleSearch as EventListener);
        document.addEventListener(FILTER_ROLE_EVENT, handleRoleFilter as EventListener);
        document.addEventListener(FILTER_UNAVAILABILITY_EVENT, handleUnavailabilityFilter as EventListener);

        // Cleanup event listeners
        return () => {
            document.removeEventListener(SEARCH_EVENT, handleSearch as EventListener);
            document.removeEventListener(FILTER_ROLE_EVENT, handleRoleFilter as EventListener);
            document.removeEventListener(FILTER_UNAVAILABILITY_EVENT, handleUnavailabilityFilter as EventListener);
        };
    }, []);

    // Generate array of dates for the current week
    const daysArray = useMemo(() => {
        return Array.from({ length: days }, (_, i) => addDays(startDate, i));
    }, [startDate, days]);

    // Filter shifts for the current week
    const currentWeekShifts = useMemo(() => {
        const weekDates = daysArray.map(day => format(day, 'yyyy-MM-dd'));
        return shifts.filter(shift => weekDates.includes(shift.shiftDate));
    }, [shifts, daysArray]);

    // Group employees by roleId (number) and apply filters
    const groupedEmployees = useMemo(() => {
        // First filter employees based on search term
        const filteredEmployees = employees.filter(emp => 
            emp.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const acc: Record<string, Employee[]> = {};

        // Initialize the groups for all valid roles
        roles.forEach(role => {
            acc[String(role.id)] = [];
        });

        filteredEmployees.forEach(emp => {
            // If a role filter is applied, only include employees with that role
            if (roleFilter !== 'all' && !emp.roles.some(r => r.toString() === roleFilter)) {
                return;
            }

            // Add employee to each of their role groups
            emp.roles.forEach(roleId => {
                // Make sure the role exists in our roles array
                if (roles.some(r => String(r.id) === String(roleId))) {
                    acc[String(roleId)].push(emp);
                }
            });
        });
        return acc;
    }, [employees, searchTerm, roleFilter, roles]);

    // Count visible employees with proper role filtering
    const visibleEmployeesCount = useMemo(() => {
        if (searchTerm === '' && roleFilter === 'all') {
            return employees.length;
        }
        
        // Filter by search term first
        const nameFilteredEmployees = employees.filter(emp => 
            emp.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        // Then apply role filter if needed
        if (roleFilter !== 'all') {
            return nameFilteredEmployees.filter(emp => 
                emp.roles.some(r => r.toString() === roleFilter)
            ).length;
        }
        
        return nameFilteredEmployees.length;
    }, [employees, searchTerm, roleFilter]);

    // Handle role collapse/expand
    const handleRoleToggle = (roleId: number) => {
        setCollapsedRoles(prev =>
            prev.includes(roleId) ? prev.filter(r => r !== roleId) : [...prev, roleId]
        );
    };

    // Handle double click to edit or add shift
    const handleDoubleClick = (
        empId: number,
        dateStr: string,
        shift?: Shift
    ) => {
        const employee = employees.find(emp => emp.id === empId);
        if (shift) {
            // Edit existing shift
            setModalData({
                ...shift,
                originalEmployeeId: shift.originalEmployeeId ?? shift.employeeId,
                originalShiftDate: shift.originalShiftDate ?? shift.shiftDate,
                originalStartTime: shift.originalStartTime ?? shift.startTime,
                isNew: false,
            });
        } else {
            // Create new shift
            setModalData({
                id: Date.now() + Math.floor(Math.random() * 10000),
                shiftDate: dateStr,
                startTime: "",
                endTime: "",
                breakDuration: 0,
                notes: "",
                employeeId: empId,
                employeeName: employee?.name,
                employeeRole: employee?.roles?.[0] || roles[0]?.id || 1,
                isNew: true,
            });
        }
        setIsModalOpen(true);
    };

    // Handle unavailability approval
    const handleApproveUnavailability = (updatedUnavailability: Unavailability) => {
        setUnavailabilityData(prev => 
            prev.map(ua => 
                ua.employeeId === updatedUnavailability.employeeId && 
                ((ua.type === "one-off" && ua.date === updatedUnavailability.date) || 
                (ua.type === "recurring" && ua.unavailableDays === updatedUnavailability.unavailableDays))
                    ? updatedUnavailability
                    : ua
            )
        );
        // Here you would typically also send this to your backend API
        console.log("Approved unavailability:", updatedUnavailability);
    };

    // Handle unavailability rejection
    const handleRejectUnavailability = (updatedUnavailability: Unavailability) => {
        setUnavailabilityData(prev => 
            prev.map(ua => 
                ua.employeeId === updatedUnavailability.employeeId && 
                ((ua.type === "one-off" && ua.date === updatedUnavailability.date) || 
                (ua.type === "recurring" && ua.unavailableDays === updatedUnavailability.unavailableDays))
                    ? updatedUnavailability
                    : ua
            )
        );
        // Here you would typically also send this to your backend API
        console.log("Rejected unavailability:", updatedUnavailability);
    };

    // Handle removing unavailability from view
    const handleRemoveUnavailability = (unavailabilityToRemove: Unavailability) => {
        // Create a unique ID for this unavailability
        const uniqueId = generateUniqueUnavailabilityId(unavailabilityToRemove);
        setHiddenUnavailabilities(prev => [...prev, uniqueId]);
        console.log("Removed unavailability from view:", unavailabilityToRemove);
    };

    // Function to generate a unique ID for an unavailability
    const generateUniqueUnavailabilityId = (ua: Unavailability): string => {
        if (ua.type === "one-off" && ua.date) {
            return `${ua.employeeId}-${ua.date}`;
        } else if (ua.type === "recurring") {
            return `${ua.employeeId}-recurring-${ua.unavailableDays?.map(d => d.day).join('-')}`;
        }
        return `${ua.employeeId}-${Math.random()}`; // Fallback
    };

    // Check if an unavailability should be hidden
    const shouldShowUnavailability = (ua: Unavailability, date: Date): boolean => {
        const uniqueId = generateUniqueUnavailabilityId(ua);
        
        // Hide based on rejected status if filter is active
        if (hideRejectedUnavailability && ua.status === 'rejected') {
            return false;
        }
        
        // Hide based on manually hidden unavailabilities
        return !hiddenUnavailabilities.includes(uniqueId);
    };

    // Handle drag and drop functionality
    const handleDragStart = (e: React.DragEvent, shift: Shift) => {
        e.dataTransfer.setData("shift", JSON.stringify(shift));
    };

    const handleDrop = (e: React.DragEvent, empId: number, dateStr: string) => {
        e.preventDefault();
        const shift = JSON.parse(e.dataTransfer.getData("shift")) as Shift;

        // Get the new employee object
        const newEmployee = employees.find(e => e.id === empId);
        let newRole = shift.employeeRole;
        if (newRole && !newEmployee?.roles?.includes(newRole)) {
            newRole = newEmployee?.roles?.[0] || roles[0]?.id || 1;
        }

        // Find exact duplicate
        const duplicate = shifts.find(
            s =>
                s.employeeId === empId &&
                s.shiftDate === dateStr &&
                s.startTime === shift.startTime &&
                s.endTime === shift.endTime &&
                s.employeeRole === newRole
        );

        // Find overlapping shift (same employee, same date, but overlapping time)
        const overlapping = shifts.find(s => {
            if (
                s.employeeId !== empId ||
                s.shiftDate !== dateStr ||
                s.employeeRole !== newRole ||
                (s.startTime === shift.startTime && s.endTime === shift.endTime)
            ) {
                return false;
            }
            // Convert times to minutes for comparison
            const [sStartH, sStartM] = s.startTime.split(":").map(Number);
            const [sEndH, sEndM] = s.endTime.split(":").map(Number);
            const [shStartH, shStartM] = shift.startTime.split(":").map(Number);
            const [shEndH, shEndM] = shift.endTime.split(":").map(Number);
            

            const sStart = sStartH * 60 + sStartM;
            const sEnd = sEndH * 60 + sEndM;
            const shStart = shStartH * 60 + shStartM;
            const shEnd = shEndH * 60 + shEndM;

            // Overlap if start is before other's end and end is after other's start
            return shStart < sEnd && shEnd > sStart;
        });

        if (duplicate) {
            if (
                window.confirm(
                    "A shift with the same time and role already exists for this employee on this day. Do you want to join the shifts?"
                )
            ) {
                const joinedShift = {
                    ...duplicate,
                    breakDuration: duplicate.breakDuration + shift.breakDuration,
                    notes: [duplicate.notes, shift.notes].filter(Boolean).join(" | "),
                };
                onRemoveShift(duplicate);
                onRemoveShift({
                    ...shift,
                    employeeId: shift.employeeId,
                    shiftDate: shift.shiftDate,
                    startTime: shift.startTime,
                    endTime: shift.endTime,
                    employeeRole: shift.employeeRole,
                });
                onAddShift(joinedShift);
            }
            // else do nothing
        } else if (overlapping) {
            if (
                window.confirm(
                    "A shift with overlapping hours and role exists for this employee on this day. Do you want to replace the existing shift?"
                )
            ) {
                onRemoveShift(overlapping);
                const updatedShift = {
                    ...shift,
                    originalEmployeeId: shift.employeeId,
                    originalShiftDate: shift.shiftDate,
                    originalStartTime: shift.startTime,
                    shiftDate: dateStr,
                    employeeId: empId,
                    employeeRole: newRole,

                };
                onEditShift(updatedShift);
            }
            // else do nothing
        } else if (shift.employeeId !== empId || shift.shiftDate !== dateStr || shift.employeeRole !== newRole) {
            const updatedShift = {
                ...shift,
                originalEmployeeId: shift.employeeId,
                originalShiftDate: shift.shiftDate,
                originalStartTime: shift.startTime,
                shiftDate: dateStr,
                employeeId: empId,
                employeeRole: newRole,
            };
            onEditShift(updatedShift);
        }
        setIsModalOpen(false);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    // Calculate shift hours
    const calculateShiftHours = (startTime: string, endTime: string, breakDuration: number) => {
        if (!startTime || !endTime) return 0;
        const [startHour, startMinute] = startTime.split(":").map(Number);
        const [endHour, endMinute] = endTime.split(":").map(Number);
        const totalMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute) - breakDuration;
        return totalMinutes / 60;
    };

    // Calculate total hours and cost for a day
    const calculateTotalHoursAndCost = (dateStr: string) => {
        const dayShifts = currentWeekShifts.filter(shift => shift.shiftDate === dateStr);
        let totalHours = 0;
        let totalCost = 0;

        dayShifts.forEach(shift => {
            const employee = employees.find(emp => emp.id === shift.employeeId);
            if (employee) {
                const hours = calculateShiftHours(shift.startTime, shift.endTime, shift.breakDuration);
                totalHours += hours;
                totalCost += hours * (employee.payrate || 0);
            }
        });

        return { totalHours, totalCost };
    };

    // Function to clear all filters
    const clearAllFilters = () => {
        setSearchTerm('');
        setRoleFilter('all');
        setHideRejectedUnavailability(false);
        
        // Dispatch events to update the dashboard state as well
        document.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: '' }));
        document.dispatchEvent(new CustomEvent(FILTER_ROLE_EVENT, { detail: 'all' }));
        document.dispatchEvent(new CustomEvent(FILTER_UNAVAILABILITY_EVENT, { detail: false }));
    };

    // Find role name by ID
    const getRoleName = (roleId: string): string => {
        const role = roles.find(r => r.id.toString() === roleId);
        return role ? role.name : `Role ${roleId}`;
    };

    // Format hours for better display
    const formatHours = (hours: number): string => {
        const wholeHours = Math.floor(hours);
        const minutes = Math.round((hours - wholeHours) * 60);
        
        if (minutes === 0) {
            return `${wholeHours}h`;
        }
        
        return `${wholeHours}h ${minutes}m`;
    };

    // Calculate weekly hours progress percentage
    const calculateHoursProgress = (actualHours: number, minHours: number): number => {
        if (minHours <= 0) return 100;
        const progress = (actualHours / minHours) * 100;
        return Math.min(progress, 100); // Cap at 100%
    };

    // Get appropriate color for hours progress
    const getProgressColor = (progress: number): 'error' | 'warning' | 'success' => {
        if (progress < 70) return 'error';
        if (progress < 100) return 'warning';
        return 'success';
    };

    // Calculate daily shift summary for an employee
    const calculateDailyShifts = (empId: number | string) => {
        // Group shifts by day for the current employee
        const empShifts = currentWeekShifts.filter(shift => shift.employeeId === empId);
        const dailyShifts: Record<string, { hours: number, count: number }> = {};
        
        // Initialize with all days of the week
        daysArray.forEach(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            dailyShifts[dateStr] = { hours: 0, count: 0 };
        });
        
        // Calculate hours and count for each day
        empShifts.forEach(shift => {
            const day = shift.shiftDate;
            const hours = calculateShiftHours(shift.startTime, shift.endTime, shift.breakDuration);
            
            dailyShifts[day] = {
                hours: (dailyShifts[day]?.hours || 0) + hours,
                count: (dailyShifts[day]?.count || 0) + 1
            };
        });
        
        return dailyShifts;
    };

    // Navigate to employee profile
    const navigateToEmployeeProfile = (employeeId: number | string) => {
        navigate(`/employees/${employeeId}`);
    };

    return (
        <div className="table-container">
            {/* Filter results counter */}
            {(searchTerm || roleFilter !== 'all' || hideRejectedUnavailability) && (
                <Box 
                    sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        p: 1, 
                        bgcolor: 'action.hover',
                        borderRadius: '4px',
                        mb: 1
                    }}
                >
                    <FilterIcon fontSize="small" sx={{ mr: 1, color: '#666' }} />
                    <Typography variant="body2" color="text.secondary">
                        Showing {visibleEmployeesCount} of {employees.length} employees
                        {roleFilter !== 'all' && ` for ${getRoleName(roleFilter)}`}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', ml: 'auto', gap: 1 }}>
                        {searchTerm && (
                            <Chip 
                                size="small" 
                                label={`Search: "${searchTerm}"`} 
                                onDelete={() => {
                                    setSearchTerm('');
                                    document.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: '' }));
                                }}
                            />
                        )}
                        
                        {roleFilter !== 'all' && (
                            <Chip 
                                size="small" 
                                label={`Role: ${getRoleName(roleFilter)}`}
                                onDelete={() => {
                                    setRoleFilter('all');
                                    document.dispatchEvent(new CustomEvent(FILTER_ROLE_EVENT, { detail: 'all' }));
                                }}
                            />
                        )}
                        
                        {hideRejectedUnavailability && (
                            <Chip 
                                size="small" 
                                label="Hiding rejected unavailabilities"
                                onDelete={() => {
                                    setHideRejectedUnavailability(false);
                                    document.dispatchEvent(new CustomEvent(FILTER_UNAVAILABILITY_EVENT, { detail: false }));
                                }}
                            />
                        )}
                        
                        <Chip 
                            size="small" 
                            color="primary"
                            label="Clear All" 
                            onClick={clearAllFilters}
                        />
                    </Box>
                </Box>
            )}
            
            <div className="table-scroll-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>
                                <Typography variant="body2" sx={{ fontSize: '0.8rem', color: '#666' }}>
                                    Staff Coverage
                                </Typography>
                            </th>
                            {daysArray.map((date, index) => (
                                <th key={index} style={{ height: '70px' }}>
                                    <StaffDistributionChart 
                                        date={date} 
                                        shifts={currentWeekShifts} 
                                        roles={roles}
                                    />
                                </th>
                            ))}
                            <th />
                        </tr>
                        <tr>
                            <th>Employee</th>
                            {daysArray.map((date) => (
                                <th key={date.toISOString()}>{format(date, "EEE dd/MM")}</th>
                            ))}
                            <th>Weekly Hours</th>
                        </tr>
                        <tr>
                            <th>Total Shifts</th>
                            {daysArray.map((date, index) => (
                                <th key={index} className="total-shifts">
                                    {currentWeekShifts.filter((shift) => shift.shiftDate === format(date, "yyyy-MM-dd")).length}
                                </th>
                            ))}
                            <th className="total-shifts-week">
                                {currentWeekShifts.length}
                            </th>
                        </tr>
                        <tr>
                            <th>Total Hours / Cost</th>
                            {daysArray.map((date, index) => {
                                const { totalHours, totalCost } = calculateTotalHoursAndCost(format(date, "yyyy-MM-dd"));
                                return (
                                    <th key={index} className="total-hours-cost">
                                        {`${totalHours.toFixed(2)} hrs / £${totalCost.toFixed(2)}`}
                                    </th>
                                );
                            })}
                            <th className="total-hours-cost-week">
                                {`${currentWeekShifts.reduce((total, shift) => {
                                    const employee = employees.find((emp) => emp.id === shift.employeeId);
                                    const shiftHours = calculateShiftHours(shift.startTime, shift.endTime, shift.breakDuration);
                                    return total + shiftHours;
                                }, 0).toFixed(2)} hrs / £${currentWeekShifts.reduce((total, shift) => {
                                    const employee = employees.find((emp) => emp.id === shift.employeeId);
                                    const shiftHours = calculateShiftHours(shift.startTime, shift.endTime, shift.breakDuration);
                                    return total + shiftHours * (employee?.payrate || 0);
                                }, 0).toFixed(2)}`}
                            </th>
                        </tr>
                        <tr>
                            <th>Weather</th>
                            {daysArray.map((date, index) => (
                                <th key={index}>
                                    <WeatherCell
                                        date={date}
                                        latitude={activeRestaurant?.latitude}
                                        longitude={activeRestaurant?.longitude}
                                    />
                                </th>
                            ))}
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {roles.map(role => {
                            // Get all employees for this role
                            const roleEmployees = groupedEmployees[role.id] || [];
                            
                            // Skip empty roles when filtering
                            if (roleEmployees.length === 0 && roleFilter !== 'all') {
                                return null;
                            }
                            
                            // Get employees whose primary role (first in array) is this role
                            const primaryRoleEmployees = roleEmployees.filter(emp => emp.roles[0] === role.id);
                            
                            const totalHours = primaryRoleEmployees.reduce((totalHours, emp) => {
                                const employeeHours = currentWeekShifts
                                    .filter((shift) => shift.employeeId === emp.id)
                                    .reduce((total, shift) => {
                                        const shiftHours = calculateShiftHours(
                                            shift.startTime,
                                            shift.endTime,
                                            shift.breakDuration
                                        );
                                        return total + shiftHours;
                                    }, 0);
                                return totalHours + employeeHours;
                            }, 0);
                            
                            const totalCost = primaryRoleEmployees.reduce((totalCost, emp) => {
                                const employeeCost = currentWeekShifts
                                    .filter((shift) => shift.employeeId === emp.id)
                                    .reduce((total, shift) => {
                                        const shiftHours = calculateShiftHours(
                                            shift.startTime,
                                            shift.endTime,
                                            shift.breakDuration
                                        );
                                        return total + shiftHours * (emp.payrate || 0);
                                    }, 0);
                                return totalCost + employeeCost;
                            }, 0);
                            
                            return (
                                <React.Fragment key={role.id}>
                                    <tr className="role-row" onClick={() => handleRoleToggle(role.id as number)}>
                                        <td colSpan={days + 2} className={`role-header ${(collapsedRoles as (string|number)[]).includes(role.id) ? 'collapsed' : ''}`}>
                                            <div className="role-content">
                                                <span>{role.name}</span>
                                                <div className="role-stats">
                                                    {`${totalHours.toFixed(2)} hrs / £${totalCost.toFixed(2)}`}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                    {!(collapsedRoles as (string|number)[]).includes(role.id) && primaryRoleEmployees.map((emp) => {
                                        const totalWeeklyHours = currentWeekShifts
                                            .filter((shift) => shift.employeeId === emp.id)
                                            .reduce((total, shift) => {
                                                const shiftHours = calculateShiftHours(
                                                    shift.startTime,
                                                    shift.endTime,
                                                    shift.breakDuration
                                                );
                                                return total + shiftHours;
                                            }, 0);
                                        
                                        const minHours = emp.minHours || 0;
                                        const progress = calculateHoursProgress(totalWeeklyHours, minHours);
                                        const progressColor = getProgressColor(progress);
                                        const belowMinHours = totalWeeklyHours < minHours;
                                        const overMinHours = totalWeeklyHours > minHours;
                                        const hoursDifference = totalWeeklyHours - minHours;
                                        const dailyShifts = calculateDailyShifts(emp.id);

                                        return (
                                            <tr key={emp.id}>
                                                <td>
                                                    <div 
                                                        className="employee-info"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigateToEmployeeProfile(emp.id);
                                                        }}
                                                    >
                                                        <img
                                                            src={emp.profilePicture || "/assets/default-profile.jpg"}
                                                            alt={`${emp.name}'s profile`}
                                                            className="profile-picture"
                                                        />
                                                        <span className="employee-name clickable">{emp.name}</span>
                                                    </div>
                                                </td>
                                                {daysArray.map((date) => {
                                                    const dateStr = format(date, "yyyy-MM-dd");
                                                    const weekday = format(date, "EEEE");
                                                    const cellShifts = currentWeekShifts.filter(
                                                        (shift) =>
                                                            shift.shiftDate === dateStr && shift.employeeId === emp.id
                                                    );

                                                    return (
                                                        <td
                                                            key={dateStr}
                                                            onDrop={(e) => handleDrop(e, emp.id as number, dateStr)}
                                                            onDragOver={handleDragOver}
                                                            onDoubleClick={() =>
                                                                handleDoubleClick(emp.id as number, dateStr, cellShifts[0])
                                                            }
                                                            style={{ minHeight: "60px" }}
                                                        >
                                                            <div className="shift-container">
                                                                {(() => {
                                                                    const ua = getUnavailabilityForDate(unavailabilityData, emp.id, date);
                                                                    return ua && shouldShowUnavailability(ua, date) ? (
                                                                        <UnavailabilityPopover 
                                                                            ua={ua} 
                                                                            date={date}
                                                                            onApprove={handleApproveUnavailability}
                                                                            onReject={handleRejectUnavailability}
                                                                            onRemove={handleRemoveUnavailability}
                                                                        />
                                                                    ) : null;
                                                                })()}

                                                                {/* Show all shifts without limit */}
                                                                {cellShifts.map((shift) => {
                                                                    const shiftRole = roles.find(r => r.id === shift.employeeRole);
                                                                    return (
                                                                        <div
                                                                            key={shift.id}
                                                                            className="shift"
                                                                            draggable
                                                                            onDragStart={(e) => handleDragStart(e, shift)}
                                                                            style={{
                                                                                background: shiftRole?.color || "#eee",
                                                                                borderRadius: "4px",
                                                                                marginBottom: "3px",
                                                                                padding: "3px 6px"
                                                                            }}
                                                                        >
                                                                            <div className="shift-role">
                                                                                {shiftRole?.name}
                                                                            </div>
                                                                            
                                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                                <div className="shift-time">
                                                                                    {`${shift.startTime} - ${shift.endTime}`}
                                                                                </div>
                                                                                <div className="shift-break">
                                                                                    {shift.breakDuration > 0 ? `${shift.breakDuration}m break` : ''}
                                                                                </div>
                                                                            </div>
                                                                            
                                                                            {shift.notes && (
                                                                                <div className="shift-notes" title={shift.notes}>
                                                                                    Notes: {shift.notes}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                                <td className="total-weekly-hours-cell">
                                                    <Box sx={{ p: 0.5 }}>
                                                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                                            <TimeIcon 
                                                                fontSize="small" 
                                                                color={progressColor}
                                                            />
                                                            <Typography
                                                                variant="body2"
                                                                fontWeight="medium"
                                                                sx={{ flex: 1 }}
                                                            >
                                                                {formatHours(totalWeeklyHours)}
                                                            </Typography>
                                                            
                                                            {belowMinHours && (
                                                                <Tooltip title="Below minimum required hours">
                                                                    <WarningIcon fontSize="small" color="error" />
                                                                </Tooltip>
                                                            )}
                                                            
                                                            {overMinHours && (
                                                                <Tooltip title="Exceeds minimum hours">
                                                                    <CheckIcon fontSize="small" color="success" />
                                                                </Tooltip>
                                                            )}
                                                            
                                                            <Tooltip
                                                                title={
                                                                    <React.Fragment>
                                                                        <Typography variant="caption" fontWeight="bold">
                                                                            Daily Breakdown:
                                                                        </Typography>
                                                                        {daysArray.map(day => {
                                                                            const dateStr = format(day, 'yyyy-MM-dd');
                                                                            const dayName = format(day, 'EEE');
                                                                            const { hours, count } = dailyShifts[dateStr];
                                                                            if (count === 0) return null;
                                                                            
                                                                            return (
                                                                                <Typography 
                                                                                    key={dateStr} 
                                                                                    variant="caption" 
                                                                                    display="block" 
                                                                                    sx={{ mt: 0.5 }}
                                                                                >
                                                                                    {dayName}: {formatHours(hours)} ({count} shift{count !== 1 ? 's' : ''})
                                                                                </Typography>
                                                                            );
                                                                        })}
                                                                    </React.Fragment>
                                                                }
                                                            >
                                                                <InfoIcon 
                                                                    fontSize="small" 
                                                                    color="action" 
                                                                    sx={{ cursor: 'pointer' }} 
                                                                />
                                                            </Tooltip>
                                                        </Stack>
                                                        
                                                        <Tooltip 
                                                            title={
                                                                <React.Fragment>
                                                                    <Typography variant="caption" display="block">
                                                                        Target: {formatHours(minHours)}
                                                                    </Typography>
                                                                    {hoursDifference !== 0 && (
                                                                        <Typography variant="caption" display="block">
                                                                            {hoursDifference > 0 
                                                                                ? `${formatHours(hoursDifference)} over minimum` 
                                                                                : `${formatHours(Math.abs(hoursDifference))} under minimum`}
                                                                        </Typography>
                                                                    )}
                                                                    <Typography variant="caption" display="block">
                                                                        Expected pay: £{(totalWeeklyHours * emp.payrate).toFixed(2)}
                                                                    </Typography>
                                                                </React.Fragment>
                                                            }
                                                        >
                                                            <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <LinearProgress
                                                                    variant="determinate"
                                                                    value={progress}
                                                                    color={progressColor}
                                                                    sx={{ 
                                                                        height: 8, 
                                                                        borderRadius: 1,
                                                                        width: '100%',
                                                                        backgroundColor: 'rgba(0,0,0,0.05)'
                                                                    }}
                                                                />
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {progress.toFixed(0)}%
                                                                </Typography>
                                                            </Box>
                                                        </Tooltip>
                                                        
                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                            Target: {formatHours(minHours)}
                                                        </Typography>
                                                    </Box>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                </table>
                
                {isModalOpen && modalData && (
                    <ShiftModal
                        shift={modalData}
                        employees={employees}
                        roles={roles}
                        onSave={(updatedShift) => {
                            const completeShift = { ...modalData, ...updatedShift } as Shift;
                            if (updatedShift.isNew) {
                                onAddShift(completeShift);
                            } else {
                                onEditShift(completeShift);
                            }
                        }}
                        onClose={() => setIsModalOpen(false)}
                        onRemove={onRemoveShift}
                    />
                )}
            </div>
        </div>
    );
};

export default ShiftPlannerTable;