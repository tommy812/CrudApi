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
import { mockEmployees, mockShifts, mockUnavailability, mockRoles } from '../mockData/mockData';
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

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { mode } = useContext(ThemeContext);
  const [tabValue, setTabValue] = useState(0);
  const isDarkMode = mode === 'dark';

  // Get current date and start of week
  const currentDate = new Date();
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });

  // Calculate statistics
  const totalEmployees = mockEmployees.length;
  const totalShifts = mockShifts.length;
  const pendingRequests = mockUnavailability.filter(ua => ua.status === 'pending').length;
  
  // Get shifts for today and upcoming
  const todayShifts = mockShifts.filter(shift => 
    isToday(parseISO(shift.shiftDate))
  );
  
  const upcomingShifts = mockShifts.filter(shift => 
    !isPast(parseISO(shift.shiftDate)) && 
    isThisWeek(parseISO(shift.shiftDate), { weekStartsOn: 1 })
  ).sort((a, b) => {
    // Sort by date, then by start time
    const dateCompare = new Date(a.shiftDate).getTime() - new Date(b.shiftDate).getTime();
    if (dateCompare !== 0) return dateCompare;
    return a.startTime.localeCompare(b.startTime);
  }).slice(0, 5);

  // Get unavailability requests, prioritizing pending ones
  const sortedUnavailability = [...mockUnavailability]
    .sort((a, b) => {
      // Pending first, then by requested date (newest first)
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return new Date(b.requestedOn).getTime() - new Date(a.requestedOn).getTime();
    })
    .slice(0, 5);

  // Function to get employee name by ID
  const getEmployeeName = (id: string | number): string => {
    const employee = mockEmployees.find(emp => emp.id === id);
    return employee ? employee.name : 'Unknown';
  };

  // Function to get role color
  const getRoleColor = (roleId: number): string => {
    const role = mockRoles.find(r => r.id === roleId);
    return role ? role.color : '#eee';
  };

  // Function to get role name
  const getRoleName = (roleId: number): string => {
    const role = mockRoles.find(r => r.id === roleId);
    return role ? role.name : 'Unknown';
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
                  const employee = mockEmployees.find(emp => emp.id === ua.employeeId);
                  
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
                            {!employee?.profilePicture && employee?.name.charAt(0)}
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
                  const employee = mockEmployees.find(emp => emp.id === shift.employeeId);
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
                            {!employee?.profilePicture && employee?.name.charAt(0)}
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

export default HomePage;
