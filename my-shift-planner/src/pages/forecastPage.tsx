import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Stack, Button, Alert, TextField, IconButton,
    Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Paper,
    CircularProgress, Snackbar,
} from '@mui/material';
import {
    TrendingUp as ForecastIcon,
    NavigateBefore as PrevIcon,
    NavigateNext as NextIcon,
    Save as SaveIcon,
} from '@mui/icons-material';
import { startOfWeek, addWeeks, subWeeks, addDays, format } from 'date-fns';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useAuth } from '../context/AuthContext';
import { useForecast, useSaveForecast } from '../hooks/useForecast';
import { ForecastDay } from '../services/forecastService';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const blankWeek = (weekStart: Date): ForecastDay[] =>
    DAYS.map((_, i) => ({
        date: format(addDays(weekStart, i), 'yyyy-MM-dd'),
        salesForecast: 0,
        covers: 0,
        notes: '',
    }));

const ForecastPage: React.FC = () => {
    const { activeRestaurant } = useRestaurantContext();
    const { canManage } = useAuth();
    const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
    const weekStartStr = format(weekStart, 'yyyy-MM-dd');

    const { data, isLoading } = useForecast(activeRestaurant?._id, weekStartStr);
    const saveMut = useSaveForecast();

    const [days, setDays] = useState<ForecastDay[]>(() => blankWeek(weekStart));
    const [savedSnack, setSavedSnack] = useState(false);

    useEffect(() => {
        if (data) {
            const seed = blankWeek(weekStart);
            const merged = seed.map(s => data.days?.find(d => d.date === s.date) || s);
            setDays(merged);
        }
    }, [data, weekStart]);

    if (!activeRestaurant) {
        return <Box p={4}><Alert severity="info">Please select a restaurant first.</Alert></Box>;
    }
    if (!canManage) {
        return <Box p={4}><Alert severity="warning">Only managers can create forecasts.</Alert></Box>;
    }

    const updateDay = (idx: number, field: keyof ForecastDay, val: string) => {
        setDays(prev => prev.map((d, i) => i === idx
            ? { ...d, [field]: field === 'notes' ? val : Number(val) || 0 }
            : d));
    };

    const handleSave = async () => {
        await saveMut.mutateAsync({
            restaurant: activeRestaurant._id,
            weekStartDate: weekStartStr,
            days,
        });
        setSavedSnack(true);
    };

    const weeklyTotal = days.reduce((sum, d) => sum + (d.salesForecast || 0), 0);
    const weeklyCovers = days.reduce((sum, d) => sum + (d.covers || 0), 0);

    return (
        <Box p={3}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <ForecastIcon color="primary" />
                    <Typography variant="h5" fontWeight="bold">Weekly Forecast</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                        {activeRestaurant.name}
                    </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton onClick={() => setWeekStart(w => subWeeks(w, 1))}><PrevIcon /></IconButton>
                    <Typography variant="body1" sx={{ minWidth: 200, textAlign: 'center' }}>
                        Week of {format(weekStart, 'dd MMM yyyy')}
                    </Typography>
                    <IconButton onClick={() => setWeekStart(w => addWeeks(w, 1))}><NextIcon /></IconButton>
                </Stack>
            </Stack>

            {isLoading ? <CircularProgress /> : (
                <>
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Day</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell align="right">Sales Forecast (£)</TableCell>
                                    <TableCell align="right">Covers</TableCell>
                                    <TableCell>Notes</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {days.map((d, i) => (
                                    <TableRow key={d.date} hover>
                                        <TableCell><strong>{DAYS[i]}</strong></TableCell>
                                        <TableCell>{format(addDays(weekStart, i), 'dd MMM')}</TableCell>
                                        <TableCell align="right">
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={d.salesForecast || ''}
                                                onChange={e => updateDay(i, 'salesForecast', e.target.value)}
                                                inputProps={{ min: 0, style: { textAlign: 'right' } }}
                                                sx={{ width: 120 }}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <TextField
                                                size="small"
                                                type="number"
                                                value={d.covers || ''}
                                                onChange={e => updateDay(i, 'covers', e.target.value)}
                                                inputProps={{ min: 0, style: { textAlign: 'right' } }}
                                                sx={{ width: 90 }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                size="small"
                                                placeholder="e.g. local event, bank holiday…"
                                                value={d.notes}
                                                onChange={e => updateDay(i, 'notes', e.target.value)}
                                                fullWidth
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow>
                                    <TableCell colSpan={2}><strong>Weekly Total</strong></TableCell>
                                    <TableCell align="right"><strong>£{weeklyTotal.toLocaleString()}</strong></TableCell>
                                    <TableCell align="right"><strong>{weeklyCovers}</strong></TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Stack direction="row" justifyContent="flex-end" mt={2}>
                        <Button
                            variant="contained"
                            startIcon={<SaveIcon />}
                            onClick={handleSave}
                            disabled={saveMut.isPending}
                        >
                            Save Forecast
                        </Button>
                    </Stack>
                </>
            )}

            <Snackbar
                open={savedSnack}
                autoHideDuration={3000}
                onClose={() => setSavedSnack(false)}
                message="Forecast saved"
            />
        </Box>
    );
};

export default ForecastPage;
