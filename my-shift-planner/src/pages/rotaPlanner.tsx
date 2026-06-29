import React, { useState, useContext, useEffect } from "react";
import ShiftPlannerTable from "../components/rotaTable/rotaTable";
import SalesForecastPanel from "../components/rotaTable/SalesForecastPanel";
import { addDays, format } from "date-fns";
import "./rotaPlanner.scss";
import { mockUnavailability, mockShifts, mockEmployees } from "../mockData/mockData";
import { RotaPlannerContext } from "../components/layout/DashboardLayout";
import { Shift } from "../types/types";
import { Box } from "@mui/material";

// Custom events
const COPY_WEEK_EVENT = 'rota-copy-week';
const DELETE_WEEK_EVENT = 'rota-delete-week';
const PUBLISH_EVENT = 'rota-publish';
const TOGGLE_FORECAST_EVENT = 'rota-toggle-forecast';

const RotaPlanner = () => {
    const [shifts, setShifts] = useState<Shift[]>(mockShifts);
    const { currentWeekStart, selectedWeekStart, roles, showForecast: contextShowForecast } = useContext(RotaPlannerContext);
    const [showForecast, setShowForecast] = useState<boolean>(contextShowForecast);

    const handleAddShift = (newShift: Shift) => {
        setShifts(prev => [
            ...prev,
            { ...newShift, id: newShift.id || Date.now() }
        ]);
    };

    const handleEditShift = (updatedShift: Shift) => {
        setShifts(prev =>
            prev.map(shift =>
                shift.id === updatedShift.id
                    ? { ...updatedShift }
                    : shift
            )
        );
    };

    const handleRemoveShift = (shiftToRemove: Shift) => {
        setShifts(prev =>
            prev.filter(shift => shift.id !== shiftToRemove.id)
        );
    };

    const handlePublish = () => {
        const currentWeekShifts = shifts.filter(shift => {
            const shiftDate = new Date(shift.shiftDate);
            const weekEnd = addDays(currentWeekStart, 6);
            return shiftDate >= currentWeekStart && shiftDate <= weekEnd;
        });
        
        if (currentWeekShifts.length === 0) {
            window.alert("There are no shifts to publish for this week.");
            return;
        }
        
        if (window.confirm(`Are you sure you want to publish ${currentWeekShifts.length} shifts for this week?`)) {
            console.log("Publishing shifts:", currentWeekShifts);
            // Here you would typically send the shifts to a backend API
            window.alert("Shifts have been published successfully!");
        }
    };

    // Handler for copying a week
    const handleCopyWeek = () => {
        if (!selectedWeekStart) return;
        const selectedWeekStartDate = selectedWeekStart as Date;
        
        const selectedWeekShifts = shifts.filter(shift => {
            const shiftDate = new Date(shift.shiftDate);
            const weekEnd = addDays(selectedWeekStartDate, 6);
            return shiftDate >= selectedWeekStartDate && shiftDate <= weekEnd;
        });
        
        if (selectedWeekShifts.length === 0) {
            if (!window.confirm("The selected week is empty. Are you sure you want to copy an empty week?")) {
                return;
            }
        }
        
        const currentWeekShifts = shifts.filter(shift => {
            const shiftDate = new Date(shift.shiftDate);
            const weekEnd = addDays(currentWeekStart, 6);
            return shiftDate >= currentWeekStart && shiftDate <= weekEnd;
        });
        
        const copiedShifts = selectedWeekShifts
            .map((shift) => {
                const originalDate = new Date(shift.shiftDate);
                const dayDiff = Math.round(
                    (originalDate.getTime() - selectedWeekStartDate.getTime()) / 
                    (1000 * 60 * 60 * 24)
                );
                const newDate = addDays(currentWeekStart, dayDiff);
                
                return {
                    ...shift,
                    id: Date.now() + Math.random(),
                    shiftDate: format(newDate, 'yyyy-MM-dd')
                };
            })
            .filter(newShift => {
                return !currentWeekShifts.some(existing =>
                    existing.employeeId === newShift.employeeId &&
                    existing.shiftDate === newShift.shiftDate &&
                    existing.startTime === newShift.startTime &&
                    existing.endTime === newShift.endTime &&
                    existing.breakDuration === newShift.breakDuration
                );
            });
            
        if (copiedShifts.length === 0) {
            window.alert("No new shifts were copied.");
            return;
        }
        
        setShifts(prevShifts => [...prevShifts, ...copiedShifts]);
    };

    // Handler for deleting shifts in a week
    const handleDeleteWeek = () => {
        if (!window.confirm("Are you sure you want to delete all shifts for this week?")) return;
        
        setShifts(prev =>
            prev.filter(shift => {
                const shiftDate = new Date(shift.shiftDate);
                const weekEnd = addDays(currentWeekStart, 6);
                return !(shiftDate >= currentWeekStart && shiftDate <= weekEnd);
            })
        );
    };

    // Set up event listeners for the dashboard actions
    useEffect(() => {
        const copyWeekHandler = () => handleCopyWeek();
        const deleteWeekHandler = () => handleDeleteWeek();
        const publishHandler = () => handlePublish();
        const forecastHandler = (event: CustomEvent) => {
            setShowForecast(event.detail);
        };

        document.addEventListener(COPY_WEEK_EVENT, copyWeekHandler);
        document.addEventListener(DELETE_WEEK_EVENT, deleteWeekHandler);
        document.addEventListener(PUBLISH_EVENT, publishHandler);
        document.addEventListener(TOGGLE_FORECAST_EVENT, forecastHandler as EventListener);

        return () => {
            document.removeEventListener(COPY_WEEK_EVENT, copyWeekHandler);
            document.removeEventListener(DELETE_WEEK_EVENT, deleteWeekHandler);
            document.removeEventListener(PUBLISH_EVENT, publishHandler);
            document.removeEventListener(TOGGLE_FORECAST_EVENT, forecastHandler as EventListener);
        };
    }, [currentWeekStart, selectedWeekStart, shifts]);

    // Keep local state in sync with context
    useEffect(() => {
        setShowForecast(contextShowForecast);
    }, [contextShowForecast]);

    return (
        <div className="rota-planner-fullpage">
            <Box sx={{ 
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden'
            }}>
                {showForecast && (
                    <SalesForecastPanel 
                        startDate={currentWeekStart}
                        shifts={shifts}
                        employees={mockEmployees}
                        roles={roles}
                    />
                )}
                
                <ShiftPlannerTable
                    employees={mockEmployees}
                    shifts={shifts}
                    unavailability={mockUnavailability}
                    startDate={currentWeekStart}
                    days={7}
                    onAddShift={handleAddShift}
                    onEditShift={handleEditShift}
                    onRemoveShift={handleRemoveShift}
                    onPublish={handlePublish}
                    roles={roles}
                />
            </Box>
        </div>
    );
};

export default RotaPlanner;