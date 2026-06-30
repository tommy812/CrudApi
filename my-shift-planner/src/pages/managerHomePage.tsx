import React, { useState, useContext } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Grid, 
  Avatar, 
  Paper, 
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Chip,
  IconButton,
  Button,
  Tab,
  Tabs,
  Badge,
  Tooltip,
  CircularProgress,
  LinearProgress,
  SxProps,
  Theme
} from '@mui/material';
import { 
  Person as PersonIcon,
  Today as TodayIcon, 
  AccessTime as TimeIcon,
  EventAvailable as EventAvailableIcon,
  EventBusy as EventBusyIcon,
  WatchLater as WatchLaterIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ArrowForward as ArrowForwardIcon,
  PendingActions as PendingActionsIcon,
  Speed as SpeedIcon,
  Group as GroupIcon,
  AttachMoney as MoneyIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useEmployees } from '../hooks/useEmployees';
import { useShifts } from '../hooks/useShifts';
import { useUnavailabilities } from '../hooks/useUnavailability';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { addDays, startOfWeek as startOfWeekFn } from 'date-fns';
import { ThemeContext } from '../theme/ThemeProvider';
import { format, isToday, isPast, isThisWeek, parseISO, startOfWeek } from 'date-fns';
import './homePage.scss';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  description: string;
  progress?: number;
}

// Card component for displaying statistics with icon
const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, description, progress }) => {
  return (
    <Card elevation={2} className="stat-card">
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="h6" component="div" fontWeight="500">
              {title}
            </Typography>
            <Typography variant="h4" component="div" fontWeight="bold" my={1}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {description}
            </Typography>
          </Box>
          <Avatar
            sx={{
              bgcolor: `${color}.light`,
              color: `${color}.main`,
              height: 56,
              width: 56
            }}
          >
            {icon}
          </Avatar>
        </Box>
        {progress !== undefined && (
          <Box sx={{ width: '100%', mt: 2 }}>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ 
                height: 6, 
                borderRadius: 3,
                backgroundColor: `${color}.lighter`,
                '& .MuiLinearProgress-bar': {
                  backgroundColor: `${color}.main`,
                }
              }} 
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const ManagerHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { mode } = useContext(ThemeContext);
  const [tabValue, setTabValue] = useState(0);
  const isDarkMode = mode === 'dark';

  const { activeRestaurant } = useRestaurantContext();
  const currentDate = new Date();
  const weekStart = startOfWeekFn(currentDate, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);

  const { data: rawEmployees = [] } = useEmployees();
  const { data: rawShifts = [] } = useShifts({ restaurant: activeRestaurant?._id, weekStart, weekEnd });
  const { data: rawUnavailability = [] } = useUnavailabilities();
  const { data: rawRoles = [] } = useQuery({ queryKey: ['roles'], queryFn: () => api.get('/roles').then(r => r.data) });

  // Normalise
  const allShifts = rawShifts.map((s: any) => ({
    id: s._id,
    shiftDate: s.shiftDate?.slice(0, 10) ?? '',
    startTime: s.startTime,
    endTime: s.endTime,
    breakDuration: s.breakDuration,
    employeeId: s.employee?._id ?? '',
    employeeRole: s.jobRole?._id,
    notes: s.notes,
    status: s.status,
  }));

  const totalEmployees = rawEmployees.length;
  const totalShifts = allShifts.length;
  const pendingRequests = rawUnavailability.filter((ua: any) => ua.status === 'pending').length;

  const todayShifts = allShifts.filter(shift => isToday(parseISO(shift.shiftDate)));
  const upcomingShifts = allShifts.filter(shift =>
    !isPast(parseISO(shift.shiftDate)) &&
    isThisWeek(parseISO(shift.shiftDate), { weekStartsOn: 1 })
  ).sort((a, b) => {
    const dateCompare = new Date(a.shiftDate).getTime() - new Date(b.shiftDate).getTime();
    if (dateCompare !== 0) return dateCompare;
    return a.startTime.localeCompare(b.startTime);
  }).slice(0, 5);

  const sortedUnavailability = [...rawUnavailability]
    .sort((a: any, b: any) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return new Date(b.requestedOn).getTime() - new Date(a.requestedOn).getTime();
    })
    .slice(0, 5);

  const getEmployeeName = (id: string | number): string => {
    const emp = rawEmployees.find((e: any) => e._id === id || e._id === String(id));
    if (!emp) return 'Unknown';
    return [(emp as any).firstName, (emp as any).lastName].filter(Boolean).join(' ');
  };

  const getRoleColor = (roleId: string | number): string => {
    const role = rawRoles.find((r: any) => r._id === roleId || r._id === String(roleId));
    return (role as any)?.color ?? '#eee';
  };

  const getRoleName = (roleId: string | number): string => {
    const role = rawRoles.find((r: any) => r._id === roleId || r._id === String(roleId));
    return (role as any)?.name ?? 'Unknown';
  };

  // Handle tab change
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number): void => {
    setTabValue(newValue);
  };

  // Function to determine status color
  const getStatusColor = (status: string): 'success' | 'error' | 'warning' | 'default' => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Calculate staffing level
  const staffingLevel = 78; // This would normally be calculated based on actual data

  // Styles for Grid items
  const gridItemSx: SxProps<Theme> = { 
    display: 'flex', 
    flexDirection: 'column'
  };

  return (
    <Box className="home-page" p={3}>
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Welcome back! Here's an overview of your shift planning.
        </Typography>
      </Box>

      {/* Stat Cards */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', mb: 4, mx: -1.5 }}>
        <Box sx={{ width: { xs: '100%', sm: '50%', md: '25%' }, p: 1.5 }}>
          <StatCard
            title="Today's Shifts"
            value={todayShifts.length}
            icon={<TodayIcon />}
            color="primary"
            description="Shifts scheduled for today"
          />
        </Box>
        <Box sx={{ width: { xs: '100%', sm: '50%', md: '25%' }, p: 1.5 }}>
          <StatCard
            title="Pending Requests"
            value={pendingRequests}
            icon={<PendingActionsIcon />}
            color="warning"
            description="Unavailability requests awaiting approval"
          />
        </Box>
        <Box sx={{ width: { xs: '100%', sm: '50%', md: '25%' }, p: 1.5 }}>
          <StatCard
            title="Total Staff"
            value={totalEmployees}
            icon={<GroupIcon />}
            color="info"
            description="Active employees in the system"
          />
        </Box>
        <Box sx={{ width: { xs: '100%', sm: '50%', md: '25%' }, p: 1.5 }}>
          <StatCard
            title="Staffing Level"
            value={`${staffingLevel}%`}
            icon={<SpeedIcon />}
            color="success"
            description="Current staffing vs. requirements"
            progress={staffingLevel}
          />
        </Box>
      </Box>

      {/* Main Content Sections */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', mx: -1.5 }}>
        {/* Left column - Unavailability Requests */}
        <Box sx={{ width: { xs: '100%', md: '50%' }, p: 1.5 }}>
          <Paper elevation={2} sx={{ height: '100%' }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box display="flex" alignItems="center">
                <EventBusyIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" component="h2">
                  Unavailability Requests
                </Typography>
              </Box>
              <Button 
                endIcon={<ArrowForwardIcon />} 
                size="small"
                onClick={() => navigate('/unavailability')}
              >
                View All
              </Button>
            </Box>
            <Divider />

            <List sx={{ p: 0 }}>
              {sortedUnavailability.length > 0 ? (
                sortedUnavailability.map((ua, index) => {
                  const employee = rawEmployees.find((emp: any) => emp._id === (ua as any).employee?._id || emp._id === String((ua as any).employeeId));
                  
                  return (
                    <React.Fragment key={`${ua.employeeId}-${index}`}>
                      <ListItem
                        secondaryAction={
                          ua.status === 'pending' ? (
                            <Box>
                              <Tooltip title="Approve">
                                <IconButton color="success" edge="end" aria-label="approve">
                                  <CheckCircleIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Reject">
                                <IconButton color="error" edge="end" aria-label="reject" sx={{ ml: 1 }}>
                                  <CancelIcon />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          ) : (
                            <Chip 
                              label={ua.status.charAt(0).toUpperCase() + ua.status.slice(1)} 
                              color={getStatusColor(ua.status)}
                              size="small"
                            />
                          )
                        }
                        sx={{ 
                          py: 1.5,
                          cursor: 'pointer',
                          '&:hover': {
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar
                            src={employee?.profilePicture || undefined}
                          >
                            {!employee?.profilePicture && ((employee as any)?.firstName || (employee as any)?.name || '?').charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={getEmployeeName(ua.employeeId)}
                          secondary={
                            <React.Fragment>
                              <Typography component="span" variant="body2" color="text.primary">
                                {ua.type === 'recurring' ? 'Recurring' : 'One-time'}{' '}
                                {ua.reason && `- ${ua.reason}`}
                              </Typography>
                              <Typography component="div" variant="caption" color="text.secondary">
                                Requested on {format(new Date(ua.requestedOn), 'MMM d, yyyy')}
                              </Typography>
                            </React.Fragment>
                          }
                        />
                      </ListItem>
                      {index < sortedUnavailability.length - 1 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  );
                })
              ) : (
                <ListItem>
                  <ListItemText
                    primary="No unavailability requests"
                    secondary="All requests have been handled"
                  />
                </ListItem>
              )}
            </List>
          </Paper>
        </Box>

        {/* Right column - Upcoming Shifts */}
        <Box sx={{ width: { xs: '100%', md: '50%' }, p: 1.5 }}>
          <Paper elevation={2} sx={{ height: '100%' }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box display="flex" alignItems="center">
                <EventAvailableIcon sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="h6" component="h2">
                  Upcoming Shifts
                </Typography>
              </Box>
              <Button 
                endIcon={<ArrowForwardIcon />} 
                size="small"
                onClick={() => navigate('/rotaPlanner')}
              >
                View Schedule
              </Button>
            </Box>
            <Divider />
            
            <List sx={{ p: 0 }}>
              {upcomingShifts.length > 0 ? (
                upcomingShifts.map((shift, index) => {
                  const employee = rawEmployees.find((emp: any) => emp._id === shift.employeeId);
                  const isCurrentDay = new Date(shift.shiftDate).toDateString() === new Date().toDateString();
                  
                  return (
                    <React.Fragment key={shift.id}>
                      <ListItem
                        sx={{ 
                          py: 1.5,
                          cursor: 'pointer',
                          '&:hover': {
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar
                            src={employee?.profilePicture || undefined}
                            sx={{ 
                              bgcolor: getRoleColor(shift.employeeRole),
                            }}
                          >
                            {!employee?.profilePicture && ((employee as any)?.firstName || (employee as any)?.name || '?').charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={getEmployeeName(shift.employeeId)}
                          secondary={
                            <React.Fragment>
                              <Typography component="span" variant="body2" color="text.primary">
                                {getRoleName(shift.employeeRole)}
                              </Typography>
                              <Box component="div" display="flex" alignItems="center" mt={0.5}>
                                <TimeIcon fontSize="small" sx={{ mr: 0.5, fontSize: '0.9rem', opacity: 0.7 }} />
                                <Typography variant="caption">
                                  {shift.startTime} - {shift.endTime}
                                </Typography>
                                <TodayIcon fontSize="small" sx={{ ml: 1, mr: 0.5, fontSize: '0.9rem', opacity: 0.7 }} />
                                <Typography variant="caption">
                                  {isCurrentDay ? 'Today' : format(new Date(shift.shiftDate), 'EEE, MMM d')}
                                </Typography>
                              </Box>
                            </React.Fragment>
                          }
                        />
                        {isCurrentDay && (
                          <Chip 
                            label="Today" 
                            color="primary" 
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </ListItem>
                      {index < upcomingShifts.length - 1 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  );
                })
              ) : (
                <ListItem>
                  <ListItemText
                    primary="No upcoming shifts"
                    secondary="No shifts scheduled for the upcoming days"
                  />
                </ListItem>
              )}
            </List>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default ManagerHomePage;
