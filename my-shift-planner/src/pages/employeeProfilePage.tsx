import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Avatar,
  Paper,
  Chip,
  Divider,
  Button,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tab,
  Tabs,
  Card,
  CardHeader,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Alert,
  SelectChangeEvent,
  Stack,
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  CalendarMonth as CalendarIcon,
  AccessTime as TimeIcon,
  EventBusy as UnavailableIcon,
  Work as WorkIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  AttachMoney as MoneyIcon,
  Description as DocumentIcon,
} from '@mui/icons-material';
import { Employee, Role, Shift, Unavailability } from '../types/types';
import { useEmployee, useUpdateEmployee } from '../hooks/useEmployees';
import { useQuery } from '@tanstack/react-query';
import { useShifts } from '../hooks/useShifts';
import { useUnavailabilities } from '../hooks/useUnavailability';
import { useRestaurantContext } from '../context/RestaurantContext';
import api from '../services/api';
import { CircularProgress } from '@mui/material';
import PayrollReport from '../components/payroll/PayrollReport';
import DocumentsPanel from '../components/documents/DocumentsPanel';

// Create a CSS file for employee profile
import './employeeProfilePage.scss';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const EmployeeProfilePage: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { activeRestaurant } = useRestaurantContext();
  const updateEmployee = useUpdateEmployee();

  const { data: apiEmployee, isLoading: empLoading } = useEmployee(employeeId || '');
  const { data: rawRoles = [] } = useQuery({ queryKey: ['roles'], queryFn: () => api.get('/roles').then(r => r.data) });
  const { data: apiShifts = [] } = useShifts({ restaurant: activeRestaurant?._id, employee: employeeId });
  const { data: apiUnavailability = [] } = useUnavailabilities({ employee: employeeId });

  const roles: Role[] = rawRoles.map((r: any) => ({ id: r._id, name: r.name, color: r.color }));

  // Normalise API employee → local Employee shape
  const employee: Employee | null = apiEmployee ? {
    id: apiEmployee._id,
    name: [apiEmployee.firstName, apiEmployee.middleName, apiEmployee.lastName].filter(Boolean).join(' '),
    roles: apiEmployee.jobRoles?.map((r: any) => r._id) ?? [],
    payrate: apiEmployee.payrate,
    minHours: apiEmployee.minHoursPerWeek,
    profilePicture: apiEmployee.profilePicture || '',
    status: apiEmployee.status,
  } : null;

  const shifts: Shift[] = apiShifts.map((s: any) => ({
    id: s._id,
    shiftDate: s.shiftDate?.slice(0, 10) ?? '',
    startTime: s.startTime,
    endTime: s.endTime,
    breakDuration: s.breakDuration,
    notes: s.notes,
    employeeId: s.employee?._id ?? '',
    employeeRole: s.jobRole?._id,
    status: s.status,
  }));

  const unavailability: Unavailability[] = apiUnavailability.map((u: any) => ({
    employeeId: u.employee?._id ?? '',
    reason: u.reason,
    status: u.status,
    requestedOn: u.requestedOn,
    approvedOn: u.approvedOn,
    approvedBy: u.approvedBy?._id,
    type: u.type,
    unavailableDays: u.unavailableDays,
    date: u.date,
    dateRange: u.dateRange,
    time: u.time,
  }));

  const [isEditing, setIsEditing] = useState(false);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    if (employee) setEditedEmployee({ ...employee });
  }, [apiEmployee]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditedEmployee(employee);
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
    if (!editedEmployee || !employeeId) return;
    const nameParts = editedEmployee.name.trim().split(' ');
    await updateEmployee.mutateAsync({
      id: employeeId,
      payload: {
        firstName: nameParts[0],
        lastName: nameParts.slice(-1)[0],
        payrate: editedEmployee.payrate,
        minHoursPerWeek: editedEmployee.minHours,
        jobRoles: editedEmployee.roles as string[],
      } as any,
    });
    setIsEditing(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editedEmployee) {
      setEditedEmployee({
        ...editedEmployee,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editedEmployee) {
      setEditedEmployee({
        ...editedEmployee,
        [e.target.name]: Number(e.target.value),
      });
    }
  };

  const handleRoleChange = (event: SelectChangeEvent<number[]>) => {
    if (editedEmployee) {
      setEditedEmployee({
        ...editedEmployee,
        roles: event.target.value as number[],
      });
    }
  };

  const getRoleName = (roleId: number): string => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.name : '';
  };

  const getRoleColor = (roleId: number): string => {
    const role = roles.find(r => r.id === roleId);
    return role?.color || '#eee';
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string): string => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    });
  };

  // Handle navigation back
  const handleGoBack = () => {
    // Go back to previous page if available, otherwise go to employees list
    if (location.key) {
      navigate(-1);
    } else {
      navigate('/employees');
    }
  };

  if (empLoading) {
    return <Box display="flex" justifyContent="center" alignItems="center" height="60vh"><CircularProgress /></Box>;
  }

  if (!employee) {
    return (
      <Box p={3}>
        <Alert severity="error">Employee not found</Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={handleGoBack}
          sx={{ mt: 2 }}
        >
          Back to Employees
        </Button>
      </Box>
    );
  }

  return (
    <Box className="employee-profile-page" p={3}>
      <Box mb={3} display="flex" alignItems="center">
        <IconButton 
          onClick={handleGoBack}
          sx={{ mr: 2 }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" component="h1" fontWeight="bold">
          Employee Profile
        </Typography>
      </Box>

      <Paper elevation={2} sx={{ mb: 3, p: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Profile Avatar Section */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            minWidth: { xs: '100%', md: '200px' } 
          }}>
            <Avatar
              src={employee.profilePicture || undefined}
              alt={employee.name}
              sx={{ width: 120, height: 120, mb: 2 }}
              className="employee-avatar"
            >
              {!employee.profilePicture && employee.name.charAt(0)}
            </Avatar>
            
            {!isEditing && (
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEditClick}
                sx={{ mb: 2 }}
              >
                Edit Profile
              </Button>
            )}
          </Box>
          
          {/* Profile Details Section */}
          <Box sx={{ flexGrow: 1 }}>
            {isEditing ? (
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={editedEmployee?.name || ''}
                  onChange={handleInputChange}
                />
                
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                  <FormControl fullWidth>
                    <InputLabel id="roles-label">Roles</InputLabel>
                    <Select
                      labelId="roles-label"
                      multiple
                      name="roles"
                      value={editedEmployee?.roles || []}
                      onChange={handleRoleChange}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {(selected as number[]).map((roleId) => (
                            <Chip 
                              key={roleId}
                              label={getRoleName(roleId)}
                              style={{ 
                                backgroundColor: getRoleColor(roleId),
                                fontWeight: 500
                              }}
                            />
                          ))}
                        </Box>
                      )}
                    >
                      {roles.map((role) => (
                        <MenuItem key={role.id} value={role.id}>
                          <Box 
                            component="span" 
                            sx={{ 
                              display: 'inline-block', 
                              width: 12, 
                              height: 12, 
                              borderRadius: '50%', 
                              bgcolor: role.color || '#ccc',
                              mr: 1
                            }} 
                          />
                          {role.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                
                  <TextField
                    label="Pay Rate (£)"
                    name="payrate"
                    type="number"
                    InputProps={{ inputProps: { min: 0, step: 0.5 } }}
                    value={editedEmployee?.payrate || 0}
                    onChange={handleNumberInputChange}
                    sx={{ minWidth: '120px' }}
                  />
                
                  <TextField
                    label="Min Hours"
                    name="minHours"
                    type="number"
                    InputProps={{ inputProps: { min: 0 } }}
                    value={editedEmployee?.minHours || 0}
                    onChange={handleNumberInputChange}
                    sx={{ minWidth: '120px' }}
                  />
                </Box>
                
                <TextField
                  fullWidth
                  label="Profile Picture URL"
                  name="profilePicture"
                  value={editedEmployee?.profilePicture || ''}
                  onChange={handleInputChange}
                />
                
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                  <Button
                    variant="outlined"
                    color="inherit"
                    startIcon={<CancelIcon />}
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    onClick={handleSaveEdit}
                  >
                    Save Changes
                  </Button>
                </Box>
              </Stack>
            ) : (
              <Stack spacing={2}>
                <Typography variant="h4">{employee.name}</Typography>
                
                <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                  {employee.roles.map(roleId => (
                    <Chip 
                      key={roleId}
                      label={getRoleName(roleId)}
                      icon={<WorkIcon />}
                      style={{ 
                        backgroundColor: getRoleColor(roleId),
                        fontWeight: 500
                      }}
                      className="role-chip"
                    />
                  ))}
                </Box>
                
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                  <Typography variant="body1">
                    <strong>Pay Rate:</strong> £{employee.payrate.toFixed(2)} per hour
                  </Typography>
                  <Typography variant="body1">
                    <strong>Minimum Hours:</strong> {employee.minHours} hours/week
                  </Typography>
                </Box>
              </Stack>
            )}
          </Box>
        </Box>
      </Paper>

      <Paper elevation={2} sx={{ mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="Shifts" />
          <Tab label="Unavailability" />
          <Tab label="Pay Report" icon={<MoneyIcon />} iconPosition="start" />
          <Tab label="Documents" icon={<DocumentIcon />} iconPosition="start" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Card variant="outlined">
            <CardHeader title="Upcoming Shifts" />
            <Divider />
            <CardContent>
              {shifts.length > 0 ? (
                <List>
                  {shifts
                    .filter(shift => new Date(shift.shiftDate) >= new Date())
                    .sort((a, b) => new Date(a.shiftDate).getTime() - new Date(b.shiftDate).getTime())
                    .map(shift => (
                      <ListItem key={shift.id} divider className="shift-item">
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              <CalendarIcon color="primary" />
                              <Typography fontWeight="medium">
                                {formatDate(shift.shiftDate)}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Box mt={1}>
                              <Box display="flex" alignItems="center" gap={1} className="shift-time">
                                <TimeIcon fontSize="small" />
                                <Typography variant="body2">
                                  {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                                </Typography>
                              </Box>
                              <Box mt={1} display="flex" gap={1} className="shift-role">
                                <Chip 
                                  size="small"
                                  label={getRoleName(shift.employeeRole || 0)}
                                  style={{ 
                                    backgroundColor: getRoleColor(shift.employeeRole || 0),
                                    fontWeight: 500
                                  }}
                                />
                                {shift.notes && (
                                  <Chip 
                                    size="small"
                                    label={shift.notes}
                                    variant="outlined"
                                  />
                                )}
                              </Box>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                </List>
              ) : (
                <Typography variant="body1" color="text.secondary" textAlign="center" py={4} className="no-data-message">
                  No upcoming shifts found
                </Typography>
              )}
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Card variant="outlined">
            <CardHeader title="Unavailability" />
            <Divider />
            <CardContent>
              {unavailability.length > 0 ? (
                <List>
                  {unavailability.map((unavailable, index) => (
                    <ListItem key={index} divider>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <UnavailableIcon color={unavailable.status === 'approved' ? 'success' : unavailable.status === 'rejected' ? 'error' : 'warning'} />
                            <Typography fontWeight="medium">
                              {unavailable.reason}
                            </Typography>
                            <Chip 
                              size="small" 
                              label={unavailable.status.toUpperCase()}
                              color={unavailable.status === 'approved' ? 'success' : unavailable.status === 'rejected' ? 'error' : 'warning'}
                              className={`unavailability-status ${unavailable.status}`}
                            />
                          </Box>
                        }
                        secondary={
                          <Box mt={1}>
                            {unavailable.type === 'recurring' && unavailable.unavailableDays && (
                              <Typography variant="body2">
                                Recurring: {unavailable.unavailableDays.map(day => 
                                  `${day.day} (${day.time})`
                                ).join(', ')}
                              </Typography>
                            )}
                            {unavailable.type === 'one-off' && unavailable.date && (
                              <Typography variant="body2">
                                Date: {formatDate(unavailable.date)} {unavailable.time && `(${unavailable.time})`}
                              </Typography>
                            )}
                            {unavailable.type === 'one-off' && unavailable.dateRange && (
                              <Typography variant="body2">
                                From {formatDate(unavailable.dateRange.from)} to {formatDate(unavailable.dateRange.to)}
                              </Typography>
                            )}
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              Requested: {formatDate(unavailable.requestedOn)}
                              {unavailable.approvedOn && ` • Processed: ${formatDate(unavailable.approvedOn)}`}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body1" color="text.secondary" textAlign="center" py={4} className="no-data-message">
                  No unavailability records found
                </Typography>
              )}
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <PayrollReport employeeId={employeeId} />
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <DocumentsPanel employeeId={employeeId || ''} />
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default EmployeeProfilePage; 