import React from 'react';
import {
    Box, Typography, Card, CardContent, Stack, Chip, Avatar,
    Button, List, ListItem, ListItemText, ListItemAvatar, Divider, Alert,
} from '@mui/material';
import {
    Store as StoreIcon,
    People as PeopleIcon,
    BeachAccess as HolidayIcon,
    CalendarMonth as CalendarIcon,
    SwapHoriz as SwapIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { useRestaurants } from '../hooks/useRestaurants';
import { useEmployees } from '../hooks/useEmployees';
import { useHolidays } from '../hooks/useHolidays';
import { useShiftSwaps } from '../hooks/useShiftSwaps';
import { useRestaurantContext } from '../context/RestaurantContext';

const SuperAdminHomePage: React.FC = () => {
    const navigate = useNavigate();
    const { data: restaurants = [] } = useRestaurants();
    const { data: employees = [] } = useEmployees();
    const { data: holidays = [] } = useHolidays({});
    const { data: swaps = [] } = useShiftSwaps({});
    const { setActiveRestaurantId } = useRestaurantContext();

    const pendingHolidays = holidays.filter(h => h.status === 'pending');
    const pendingSwaps = swaps.filter(s => s.status === 'pending_manager' || s.status === 'pending_target');

    const employeesByRestaurant = (restaurantId: string) =>
        employees.filter(e => e.restaurants?.some((r: any) => (r._id ?? r) === restaurantId)).length;

    const openRotaFor = (restaurantId: string) => {
        setActiveRestaurantId(restaurantId);
        navigate('/rotaPlanner');
    };

    return (
        <Box p={3}>
            <Typography variant="h4" fontWeight="bold" mb={1}>Group Overview</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
                Manage all sites and staff across the group.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} mb={3} flexWrap="wrap">
                <Card sx={{ flex: 1, minWidth: 180 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <StoreIcon color="primary" />
                            <Typography variant="body2">Sites</Typography>
                        </Stack>
                        <Typography variant="h4" fontWeight="bold">
                            {restaurants.filter(r => r.status === 'active').length}
                        </Typography>
                    </CardContent>
                </Card>
                <Card sx={{ flex: 1, minWidth: 180 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <PeopleIcon color="primary" />
                            <Typography variant="body2">Employees</Typography>
                        </Stack>
                        <Typography variant="h4" fontWeight="bold">{employees.length}</Typography>
                    </CardContent>
                </Card>
                <Card sx={{ flex: 1, minWidth: 180 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <HolidayIcon color="warning" />
                            <Typography variant="body2">Pending Holidays</Typography>
                        </Stack>
                        <Typography variant="h4" fontWeight="bold">{pendingHolidays.length}</Typography>
                    </CardContent>
                </Card>
                <Card sx={{ flex: 1, minWidth: 180 }}>
                    <CardContent>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <SwapIcon color="info" />
                            <Typography variant="body2">Pending Swaps</Typography>
                        </Stack>
                        <Typography variant="h4" fontWeight="bold">{pendingSwaps.length}</Typography>
                    </CardContent>
                </Card>
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                <Card sx={{ flex: 2 }}>
                    <CardContent>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6">All Restaurants</Typography>
                            <Button size="small" onClick={() => navigate('/restaurants')}>Manage</Button>
                        </Stack>
                        {restaurants.length === 0 ? (
                            <Alert severity="info">No restaurants yet. Create one to get started.</Alert>
                        ) : (
                            <List dense>
                                {restaurants.map(r => (
                                    <React.Fragment key={r._id}>
                                        <ListItem
                                            secondaryAction={
                                                <Button size="small" startIcon={<CalendarIcon />} onClick={() => openRotaFor(r._id)}>
                                                    Rota
                                                </Button>
                                            }
                                        >
                                            <ListItemAvatar>
                                                <Avatar><StoreIcon /></Avatar>
                                            </ListItemAvatar>
                                            <ListItemText
                                                primary={r.name}
                                                secondary={`${r.address?.city || ''} • ${employeesByRestaurant(r._id)} employees • ${r.status}`}
                                            />
                                        </ListItem>
                                        <Divider />
                                    </React.Fragment>
                                ))}
                            </List>
                        )}
                    </CardContent>
                </Card>

                <Card sx={{ flex: 1 }}>
                    <CardContent>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="h6">Pending Holidays</Typography>
                            <Button size="small" onClick={() => navigate('/holidays')}>Review</Button>
                        </Stack>
                        {pendingHolidays.length === 0 ? (
                            <Alert severity="success">All caught up.</Alert>
                        ) : (
                            <List dense>
                                {pendingHolidays.slice(0, 6).map(h => (
                                    <React.Fragment key={h._id}>
                                        <ListItem>
                                            <ListItemText
                                                primary={`${h.employee?.firstName || ''} ${h.employee?.lastName || ''}`}
                                                secondary={`${format(parseISO(h.startDate), 'dd MMM')} – ${format(parseISO(h.endDate), 'dd MMM')} (${h.totalDays}d)`}
                                            />
                                            <Chip label={h.type} size="small" />
                                        </ListItem>
                                        <Divider />
                                    </React.Fragment>
                                ))}
                            </List>
                        )}
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
};

export default SuperAdminHomePage;
