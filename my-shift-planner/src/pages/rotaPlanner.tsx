import React, { useState, useContext, useEffect } from 'react';
import ShiftPlannerTable from '../components/rotaTable/rotaTable';
import SalesForecastPanel from '../components/rotaTable/SalesForecastPanel';
import { addDays, format, startOfWeek } from 'date-fns';
import './rotaPlanner.scss';
import { RotaPlannerContext } from '../components/layout/DashboardLayout';
import {
    Box, CircularProgress, Alert, Typography,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Table, TableHead, TableBody, TableRow, TableCell, Chip, Snackbar,
} from '@mui/material';
import LabourCostBar from '../components/rotaTable/LabourCostBar';
import { AutoAwesome as AiIcon } from '@mui/icons-material';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useEmployees } from '../hooks/useEmployees';
import { useShifts, useCreateShift, useCreateShiftsBulk, useUpdateShift, useDeleteShift, usePublishShifts, useDeleteWeekShifts } from '../hooks/useShifts';
import { useUnavailabilities } from '../hooks/useUnavailability';
import { useAiSchedule } from '../hooks/useAiSchedule';
import { AiSuggestedShift } from '../services/aiScheduleService';
import { ApiShift } from '../services/shiftService';
import { ApiEmployee } from '../services/employeeService';
import { Shift } from '../types/types';

const COPY_WEEK_EVENT = 'rota-copy-week';
const DELETE_WEEK_EVENT = 'rota-delete-week';
const PUBLISH_EVENT = 'rota-publish';
const TOGGLE_FORECAST_EVENT = 'rota-toggle-forecast';
const AI_SUGGEST_EVENT = 'rota-ai-suggest';

// Adapts API shift → local Shift type used by the table component
const toLocalShift = (s: ApiShift): Shift => ({
    id: s._id as any,
    shiftDate: format(new Date(s.shiftDate), 'yyyy-MM-dd'),
    startTime: s.startTime,
    endTime: s.endTime,
    breakDuration: s.breakDuration,
    notes: s.notes,
    employeeId: s.employee._id,
    employeeName: `${s.employee.firstName} ${s.employee.lastName}`,
    employeeRole: s.jobRole ? (s.jobRole._id as any) : undefined,
    status: s.status,
});

// Adapts API employee → shape expected by rotaTable
const toLocalEmployee = (e: ApiEmployee) => ({
    id: e._id,
    name: [e.firstName, e.middleName, e.lastName].filter(Boolean).join(' '),
    roles: e.jobRoles.map((r: any) => r._id),
    payrate: e.payrate,
    minHours: e.minHoursPerWeek,
    profilePicture: e.profilePicture || '',
});

const RotaPlanner: React.FC = () => {
    const { currentWeekStart, selectedWeekStart, roles, showForecast: contextShowForecast, isFullscreen: contextIsFullscreen } = useContext(RotaPlannerContext);
    const [showForecast, setShowForecast] = useState<boolean>(contextShowForecast);
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const { activeRestaurant } = useRestaurantContext();

    const weekEnd = addDays(currentWeekStart, 6);

    const { data: apiShifts = [], isLoading: shiftsLoading, error: shiftsError } = useShifts({
        restaurant: activeRestaurant?._id,
        weekStart: currentWeekStart,
        weekEnd,
    });

    const { data: apiEmployees = [], isLoading: empLoading } = useEmployees();
    const { data: unavailabilityData = [] } = useUnavailabilities({
        restaurant: activeRestaurant?._id,
    });

    const createShiftMutation    = useCreateShift();
    const createBulkMutation     = useCreateShiftsBulk();
    const updateShiftMutation    = useUpdateShift();
    const deleteShiftMutation    = useDeleteShift();
    const publishMutation        = usePublishShifts();
    const deleteWeekMutation     = useDeleteWeekShifts();
    const aiScheduleMutation     = useAiSchedule();

    const [aiDialogOpen, setAiDialogOpen] = useState(false);
    const [aiSuggestions, setAiSuggestions] = useState<AiSuggestedShift[]>([]);
    const [aiReasoning, setAiReasoning] = useState('');
    const [publishSnackbar, setPublishSnackbar] = useState(false);

    // Labour cost overlay
    const revenueKey = `revenueTarget_${activeRestaurant?._id ?? 'default'}`;
    const [revenueTarget, setRevenueTarget] = useState<number>(() => {
        const stored = localStorage.getItem(revenueKey);
        return stored ? parseFloat(stored) : 15000;
    });
    const handleRevenueChange = (val: number) => {
        setRevenueTarget(val);
        localStorage.setItem(revenueKey, String(val));
    };

    const shifts   = apiShifts.map(toLocalShift);
    const employees = apiEmployees
        .filter(e => !activeRestaurant || e.restaurants?.some((r: any) => (r._id ?? r) === activeRestaurant._id))
        .map(toLocalEmployee);

    // Weekly labour cost derived from current week's shifts
    const weeklyCost = shifts
        .filter(s => {
            const d = s.shiftDate;
            return d >= format(currentWeekStart, 'yyyy-MM-dd') && d <= format(weekEnd, 'yyyy-MM-dd');
        })
        .reduce((sum, s) => {
            const emp = employees.find(e => String(e.id) === String(s.employeeId));
            if (!emp) return sum;
            const [sh, sm] = s.startTime.split(':').map(Number);
            const [eh, em] = s.endTime.split(':').map(Number);
            const hours = Math.max(0, ((eh * 60 + em) - (sh * 60 + sm) - (s.breakDuration ?? 30)) / 60);
            return sum + hours * (emp.payrate ?? 0);
        }, 0);

    const handleAddShift = (newShift: Shift) => {
        if (!activeRestaurant) return;
        createShiftMutation.mutate({
            employee: String(newShift.employeeId),
            restaurant: activeRestaurant._id,
            jobRole: newShift.employeeRole ? String(newShift.employeeRole) : undefined,
            shiftDate: newShift.shiftDate,
            startTime: newShift.startTime,
            endTime: newShift.endTime,
            breakDuration: newShift.breakDuration,
            notes: newShift.notes,
        });
    };

    const handleEditShift = (updatedShift: Shift) => {
        updateShiftMutation.mutate({
            id: String(updatedShift.id),
            payload: {
                shiftDate: updatedShift.shiftDate,
                startTime: updatedShift.startTime,
                endTime: updatedShift.endTime,
                breakDuration: updatedShift.breakDuration,
                notes: updatedShift.notes,
                jobRole: updatedShift.employeeRole ? String(updatedShift.employeeRole) : undefined,
            },
        });
    };

    const handleRemoveShift = (shiftToRemove: Shift) => {
        deleteShiftMutation.mutate(String(shiftToRemove.id));
    };

    const handlePublish = () => {
        if (!activeRestaurant) return;
        if (shifts.length === 0) {
            window.alert('There are no shifts to publish for this week.');
            return;
        }
        if (window.confirm(`Publish ${shifts.length} shifts for this week?`)) {
            publishMutation.mutate(
                {
                    restaurant: activeRestaurant._id,
                    weekStart: format(currentWeekStart, 'yyyy-MM-dd'),
                    weekEnd: format(weekEnd, 'yyyy-MM-dd'),
                },
                { onSuccess: () => setPublishSnackbar(true) }
            );
        }
    };

    const handleCopyWeek = () => {
        if (!selectedWeekStart || !activeRestaurant) return;
        const selectedWeekStartDate = selectedWeekStart as Date;

        const selectedWeekShifts = apiShifts.filter(s => {
            const d = new Date(s.shiftDate);
            return d >= selectedWeekStartDate && d <= addDays(selectedWeekStartDate, 6);
        });

        if (selectedWeekShifts.length === 0) {
            if (!window.confirm('The selected week is empty. Copy anyway?')) return;
        }

        const payload = selectedWeekShifts.map(s => {
            const origDate = new Date(s.shiftDate);
            const dayDiff = Math.round((origDate.getTime() - selectedWeekStartDate.getTime()) / 86400000);
            const newDate = format(addDays(currentWeekStart, dayDiff), 'yyyy-MM-dd');
            return {
                employee: s.employee._id,
                restaurant: activeRestaurant._id,
                jobRole: s.jobRole?._id,
                shiftDate: newDate,
                startTime: s.startTime,
                endTime: s.endTime,
                breakDuration: s.breakDuration,
                notes: s.notes,
            };
        });

        createBulkMutation.mutate(payload as any);
    };

    const handleDeleteWeek = () => {
        if (!activeRestaurant) return;
        if (!window.confirm('Delete all shifts for this week?')) return;
        deleteWeekMutation.mutate({
            restaurant: activeRestaurant._id,
            weekStart: format(currentWeekStart, 'yyyy-MM-dd'),
            weekEnd: format(weekEnd, 'yyyy-MM-dd'),
        });
    };

    const handleAiSuggest = async () => {
        if (!activeRestaurant) return;
        try {
            const result = await aiScheduleMutation.mutateAsync({
                restaurant: activeRestaurant._id,
                weekStart: format(currentWeekStart, 'yyyy-MM-dd'),
            });
            setAiSuggestions(result.shifts);
            setAiReasoning(result.reasoning);
            setAiDialogOpen(true);
        } catch (err: any) {
            window.alert(err?.response?.data?.message || 'AI scheduling failed. Check that ANTHROPIC_API_KEY is set in server/.env');
        }
    };

    const handleApplyAiSuggestions = () => {
        if (!activeRestaurant) return;
        const payload = aiSuggestions.map(s => ({
            employee: s.employeeId,
            restaurant: activeRestaurant._id,
            shiftDate: s.shiftDate,
            startTime: s.startTime,
            endTime: s.endTime,
            breakDuration: activeRestaurant.defaultBreakDuration ?? 30,
            notes: s.notes || '',
        }));
        createBulkMutation.mutate(payload as any);
        setAiDialogOpen(false);
    };

    useEffect(() => {
        const handlers = {
            [COPY_WEEK_EVENT]:    () => handleCopyWeek(),
            [DELETE_WEEK_EVENT]:  () => handleDeleteWeek(),
            [PUBLISH_EVENT]:      () => handlePublish(),
            [TOGGLE_FORECAST_EVENT]: (e: Event) => setShowForecast((e as CustomEvent).detail),
            [AI_SUGGEST_EVENT]:   () => handleAiSuggest(),
        };
        Object.entries(handlers).forEach(([ev, fn]) => document.addEventListener(ev, fn as any));
        return () => Object.entries(handlers).forEach(([ev, fn]) => document.removeEventListener(ev, fn as any));
    }, [currentWeekStart, selectedWeekStart, apiShifts, activeRestaurant]);

    useEffect(() => { setShowForecast(contextShowForecast); }, [contextShowForecast]);
    useEffect(() => { setIsFullscreen(contextIsFullscreen); }, [contextIsFullscreen]);

    // ESC exits fullscreen
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isFullscreen) {
                document.dispatchEvent(new CustomEvent('rota-toggle-fullscreen', { detail: false }));
                setIsFullscreen(false);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isFullscreen]);

    if (!activeRestaurant) {
        return (
            <Box p={4}>
                <Alert severity="info">Please select a restaurant to view the rota.</Alert>
            </Box>
        );
    }

    if (shiftsLoading || empLoading) {
        return <Box display="flex" justifyContent="center" alignItems="center" height="60vh"><CircularProgress /></Box>;
    }

    if (shiftsError) {
        return <Box p={4}><Alert severity="error">Failed to load shifts. Check your connection.</Alert></Box>;
    }

    return (
        <div className={`rota-planner-fullpage${isFullscreen ? ' rota-fullscreen' : ''}`}>
            <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                <LabourCostBar
                    weeklyCost={weeklyCost}
                    revenueTarget={revenueTarget}
                    onRevenueChange={handleRevenueChange}
                />
                {showForecast && (
                    <SalesForecastPanel
                        startDate={currentWeekStart}
                        shifts={shifts}
                        employees={employees}
                        roles={roles}
                    />
                )}
                <ShiftPlannerTable
                    employees={employees}
                    shifts={shifts}
                    unavailability={unavailabilityData as any}
                    startDate={currentWeekStart}
                    days={7}
                    onAddShift={handleAddShift}
                    onEditShift={handleEditShift}
                    onRemoveShift={handleRemoveShift}
                    onPublish={handlePublish}
                    roles={roles}
                />
            </Box>

            {/* Publish success snackbar */}
            <Snackbar
                open={publishSnackbar}
                autoHideDuration={4000}
                onClose={() => setPublishSnackbar(false)}
                message="Rota published — staff notified"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            />

            {/* AI Schedule Suggestion Dialog */}
            <Dialog open={aiDialogOpen} onClose={() => setAiDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AiIcon color="secondary" />
                    AI Rota Suggestion — week of {format(currentWeekStart, 'dd MMM yyyy')}
                </DialogTitle>
                <DialogContent dividers>
                    {aiReasoning && (
                        <Box mb={2} p={1.5} sx={{ bgcolor: 'secondary.50', borderRadius: 1, border: '1px solid', borderColor: 'secondary.200' }}>
                            <Typography variant="body2" color="text.secondary">{aiReasoning}</Typography>
                        </Box>
                    )}
                    {aiSuggestions.length === 0 ? (
                        <Typography color="text.secondary">No shifts suggested.</Typography>
                    ) : (
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Employee</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Start</TableCell>
                                    <TableCell>End</TableCell>
                                    <TableCell>Notes</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {aiSuggestions.map((s, i) => (
                                    <TableRow key={i} hover>
                                        <TableCell>{s.employeeName}</TableCell>
                                        <TableCell>{s.shiftDate}</TableCell>
                                        <TableCell><Chip label={s.startTime} size="small" color="primary" variant="outlined" /></TableCell>
                                        <TableCell><Chip label={s.endTime} size="small" color="primary" variant="outlined" /></TableCell>
                                        <TableCell><Typography variant="caption">{s.notes}</Typography></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAiDialogOpen(false)}>Discard</Button>
                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<AiIcon />}
                        onClick={handleApplyAiSuggestions}
                        disabled={aiSuggestions.length === 0}
                    >
                        Apply All Shifts ({aiSuggestions.length})
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default RotaPlanner;
