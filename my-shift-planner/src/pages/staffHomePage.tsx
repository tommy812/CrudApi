import React from 'react';
import {
    Box, Typography, Card, CardContent, Button, Stack, Chip,
    List, ListItem, ListItemText, Divider, LinearProgress, Alert,
} from '@mui/material';
import {
    CalendarMonth as CalendarIcon,
    BeachAccess as HolidayIcon,
    AccessTime as TimeIcon,
    Person as PersonIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { format, parseISO, startOfWeek, addDays, isToday } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useShifts } from '../hooks/useShifts';
import { useHolidayBalance, useHolidays } from '../hooks/useHolidays';

const StaffHomePage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { activeRestaurant } = useRestaurantContext();

    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd   = addDays(weekStart, 6);

    const { data: shifts = [] } = useShifts({
        restaurant: activeRestaurant?._id,
        weekStart, weekEnd,
    });
    const { data: balance } = useHolidayBalance(user?._id || '');
    const { data: holidays = [] } = useHolidays({});

    const myShifts = shifts.filter((s: any) => s.employee?._id === user?._id);
    const todayShift = myShifts.find((s: any) => isToday(parseISO(s.shiftDate)));
    const myPendingHolidays = holidays.filter(h => h.status === 'pending').length;

    return (
        <Box p={3}>
            <Typography variant="h4" fontWeight="bold" mb={1}>
                Welcome, {user?.firstName}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
                {activeRestaurant ? `Working at ${activeRestaurant.name}` : 'No restaurant assigned'}
            </Typography>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                <Card sx={{ flex: 1 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                            <TimeIcon color="primary" />
                            <Typography variant="h6">Today's Shift</Typography>
                        </Stack>
                        {todayShift ? (
                            <>
                                <Typography variant="h5" fontWeight="bold">
                                    {todayShift.startTime} – {todayShift.endTime}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {todayShift.jobRole?.name || ''}
                                </Typography>
                            </>
                        ) : (
                            <Typography variant="body2" color="text.secondary">No shift today</Typography>
                        )}
                    </CardContent>
                </Card>

                <Card sx={{ flex: 1 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                            <HolidayIcon color="primary" />
                            <Typography variant="h6">Holiday Balance</Typography>
                        </Stack>
                        {balance ? (
                            <>
                                <Typography variant="h5" fontWeight="bold">
                                    {balance.remaining.toFixed(1)} / {balance.entitlement.toFixed(0)} days
                                </Typography>
                                <LinearProgress
                                    variant="determinate"
                                    value={(balance.used / balance.entitlement) * 100}
                                    sx={{ mt: 1 }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                    {balance.used.toFixed(1)} days used this leave year
                                </Typography>
                            </>
                        ) : (
                            <Typography variant="body2" color="text.secondary">Loading…</Typography>
                        )}
                        {myPendingHolidays > 0 && (
                            <Chip
                                label={`${myPendingHolidays} pending request${myPendingHolidays > 1 ? 's' : ''}`}
                                color="warning" size="small" sx={{ mt: 1 }}
                            />
                        )}
                    </CardContent>
                </Card>

                <Card sx={{ flex: 1 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                            <PersonIcon color="primary" />
                            <Typography variant="h6">This Week</Typography>
                        </Stack>
                        <Typography variant="h5" fontWeight="bold">
                            {myShifts.length} shift{myShifts.length !== 1 ? 's' : ''}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {format(weekStart, 'dd MMM')} – {format(weekEnd, 'dd MMM')}
                        </Typography>
                    </CardContent>
                </Card>
            </Stack>

            <Stack direction="row" spacing={2} mt={3}>
                <Button
                    variant="contained" startIcon={<CalendarIcon />}
                    onClick={() => navigate('/rotaPlanner')}
                >
                    View Rota
                </Button>
                <Button
                    variant="outlined" startIcon={<HolidayIcon />}
                    onClick={() => navigate('/holidays')}
                >
                    Request Holiday
                </Button>
            </Stack>

            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Typography variant="h6" mb={2}>My Shifts This Week</Typography>
                    {myShifts.length === 0 ? (
                        <Alert severity="info">No shifts scheduled this week.</Alert>
                    ) : (
                        <List dense>
                            {myShifts
                                .sort((a: any, b: any) => a.shiftDate.localeCompare(b.shiftDate))
                                .map((s: any) => (
                                    <React.Fragment key={s._id}>
                                        <ListItem>
                                            <ListItemText
                                                primary={`${format(parseISO(s.shiftDate), 'EEE dd MMM')} — ${s.startTime}–${s.endTime}`}
                                                secondary={s.jobRole?.name || ''}
                                            />
                                            <Chip
                                                size="small"
                                                label={s.status}
                                                color={s.status === 'published' ? 'success' : 'default'}
                                            />
                                        </ListItem>
                                        <Divider />
                                    </React.Fragment>
                                ))}
                        </List>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

export default StaffHomePage;
