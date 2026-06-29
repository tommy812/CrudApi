import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Card,
  CardHeader,
  CardContent,
  Divider,
  Tooltip,
  Alert,
  CircularProgress,
  Stack
} from '@mui/material';
import {
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  CalendarMonth as CalendarIcon,
  Person as PersonIcon,
  AccessTime as AccessTimeIcon,
  AttachMoney as MoneyIcon,
  Summarize as SummarizeIcon
} from '@mui/icons-material';
import { mockEmployees, mockShifts, mockRoles } from '../../mockData/mockData';
import { Employee, Shift, Role } from '../../types/types';
import { 
  startOfMonth, 
  endOfMonth, 
  format, 
  isWithinInterval, 
  parseISO, 
  differenceInMinutes, 
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  parse
} from 'date-fns';

interface PayrollReportProps {
  employeeId?: string | number; // Optional, if provided will only show data for this employee
}

interface PayrollData {
  employeeId: string | number;
  employeeName: string;
  totalHours: number;
  payrate: number;
  totalPay: number;
  roles: string[];
  roleColors: string[];
  shiftCount: number;
}

const timeRangeOptions = [
  { value: 'current-week', label: 'Current Week' },
  { value: 'previous-week', label: 'Previous Week' },
  { value: 'current-month', label: 'Current Month' },
  { value: 'previous-month', label: 'Previous Month' },
  { value: 'custom', label: 'Custom Range' }
];

const PayrollReport: React.FC<PayrollReportProps> = ({ employeeId }) => {
  const [startDate, setStartDate] = useState<Date>(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState<Date>(endOfMonth(new Date()));
  const [timeRange, setTimeRange] = useState<string>('current-month');
  const [loading, setLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);
  const [showAll, setShowAll] = useState<boolean>(false);
  
  // For fallback UI
  const [startDateString, setStartDateString] = useState<string>(format(startDate, 'yyyy-MM-dd'));
  const [endDateString, setEndDateString] = useState<string>(format(endDate, 'yyyy-MM-dd'));
  
  // Update string dates when actual dates change
  useEffect(() => {
    setStartDateString(format(startDate, 'yyyy-MM-dd'));
    setEndDateString(format(endDate, 'yyyy-MM-dd'));
  }, [startDate, endDate]);
  
  // Update actual dates when string dates change
  useEffect(() => {
    try {
      const parsedStart = parse(startDateString, 'yyyy-MM-dd', new Date());
      if (!isNaN(parsedStart.getTime())) {
        setStartDate(parsedStart);
      }
    } catch (error) {
      console.error("Error parsing start date:", error);
    }
  }, [startDateString]);
  
  useEffect(() => {
    try {
      const parsedEnd = parse(endDateString, 'yyyy-MM-dd', new Date());
      if (!isNaN(parsedEnd.getTime())) {
        setEndDate(parsedEnd);
      }
    } catch (error) {
      console.error("Error parsing end date:", error);
    }
  }, [endDateString]);
  
  // Select current data based on date range and employee filter
  const payrollData = useMemo(() => {
    try {
      // Filter shifts by date range
      const filteredShifts = mockShifts.filter(shift => {
        try {
          const shiftDate = parseISO(shift.shiftDate);
          return isWithinInterval(shiftDate, { start: startDate, end: endDate });
        } catch (error) {
          console.error("Error parsing shift date:", error);
          return false;
        }
      });
      
      // Filter by employee if employeeId is provided
      const filteredByEmployee = employeeId 
        ? filteredShifts.filter(shift => shift.employeeId.toString() === employeeId.toString())
        : filteredShifts;
      
      // Get unique employee IDs
      const uniqueEmployeeIds = Array.from(new Set(filteredByEmployee.map(s => s.employeeId)));
      
      // Calculate payroll data for each employee
      return uniqueEmployeeIds.map(id => {
        const employee = mockEmployees.find(e => e.id === id);
        if (!employee) return null;
        
        const employeeShifts = filteredByEmployee.filter(s => s.employeeId === id);
        
        // Calculate total hours
        let totalMinutes = 0;
        employeeShifts.forEach(shift => {
          try {
            const startMinutes = parseTime(shift.startTime);
            const endMinutes = parseTime(shift.endTime);
            
            // Ensure valid time values
            if (isNaN(startMinutes) || isNaN(endMinutes)) {
              console.error("Invalid time format:", shift.startTime, shift.endTime);
              return;
            }
            
            let shiftMinutes = endMinutes > startMinutes 
              ? endMinutes - startMinutes 
              : (24 * 60) - startMinutes + endMinutes;
            
            // Subtract break time (ensure it's a number)
            const breakDuration = typeof shift.breakDuration === 'number' ? shift.breakDuration : 0;
            shiftMinutes -= breakDuration;
            
            totalMinutes += shiftMinutes;
          } catch (error) {
            console.error("Error calculating shift time:", error);
          }
        });
        
        const totalHours = totalMinutes / 60;
        const totalPay = totalHours * employee.payrate;
        
        // Get role information
        const roles = employee.roles.map(roleId => {
          const role = mockRoles.find(r => r.id === roleId);
          return role ? role.name : 'Unknown';
        });
        
        const roleColors = employee.roles.map(roleId => {
          const role = mockRoles.find(r => r.id === roleId);
          return role?.color || '#ccc';
        });
        
        return {
          employeeId: employee.id,
          employeeName: employee.name,
          totalHours,
          payrate: employee.payrate,
          totalPay,
          roles,
          roleColors,
          shiftCount: employeeShifts.length
        };
      }).filter(Boolean) as PayrollData[];
    } catch (error) {
      console.error("Error generating payroll data:", error);
      return [];
    }
  }, [startDate, endDate, employeeId]);
  
  // Parse time string (e.g., "09:00") to minutes since midnight
  const parseTime = (timeString: string): number => {
    try {
      if (!timeString || typeof timeString !== 'string') {
        console.error("Invalid time string:", timeString);
        return 0;
      }
      
      const [hours, minutes] = timeString.split(':').map(Number);
      
      if (isNaN(hours) || isNaN(minutes)) {
        console.error("Could not parse time components:", hours, minutes);
        return 0;
      }
      
      return (hours * 60) + minutes;
    } catch (error) {
      console.error("Error parsing time:", error);
      return 0;
    }
  };

  // Handle time range changes
  useEffect(() => {
    setLoading(true);
    const now = new Date();
    
    switch (timeRange) {
      case 'current-week':
        setStartDate(startOfWeek(now, { weekStartsOn: 1 }));
        setEndDate(endOfWeek(now, { weekStartsOn: 1 }));
        break;
      case 'previous-week':
        const lastWeek = new Date(now);
        lastWeek.setDate(now.getDate() - 7);
        setStartDate(startOfWeek(lastWeek, { weekStartsOn: 1 }));
        setEndDate(endOfWeek(lastWeek, { weekStartsOn: 1 }));
        break;
      case 'current-month':
        setStartDate(startOfMonth(now));
        setEndDate(endOfMonth(now));
        break;
      case 'previous-month':
        const lastMonth = subMonths(now, 1);
        setStartDate(startOfMonth(lastMonth));
        setEndDate(endOfMonth(lastMonth));
        break;
      // For custom range, we don't change the dates here
    }
    
    setTimeout(() => setLoading(false), 300); // Simulate loading for better UX
  }, [timeRange]);

  // Export to CSV
  const handleExportCSV = () => {
    setExportLoading(true);
    
    // CSV Header
    const headers = [
      'Employee ID',
      'Employee Name',
      'Roles',
      'Pay Rate (£)',
      'Total Hours',
      'Total Pay (£)',
      'Shift Count'
    ];
    
    // Process data for CSV
    const csvData = payrollData.map(data => [
      data.employeeId,
      data.employeeName,
      data.roles.join(', '),
      data.payrate.toFixed(2),
      data.totalHours.toFixed(2),
      data.totalPay.toFixed(2),
      data.shiftCount
    ]);
    
    // Create CSV content
    let csvContent = headers.join(',') + '\n';
    csvData.forEach(row => {
      // Ensure proper CSV escaping for fields that might contain commas
      const escapedRow = row.map(field => {
        // If field contains comma, quote, or newline, wrap in quotes and escape quotes
        if (typeof field === 'string' && (field.includes(',') || field.includes('"') || field.includes('\n'))) {
          return `"${field.replace(/"/g, '""')}"`;
        }
        return field;
      });
      csvContent += escapedRow.join(',') + '\n';
    });
    
    // Create and download the file
    const encodedUri = encodeURI('data:text/csv;charset=utf-8,' + csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    
    // Set filename with date range included
    const startDateStr = format(startDate, 'yyyy-MM-dd');
    const endDateStr = format(endDate, 'yyyy-MM-dd');
    const fileName = employeeId 
      ? `payroll_employee_${employeeId}_${startDateStr}_to_${endDateStr}.csv`
      : `payroll_all_employees_${startDateStr}_to_${endDateStr}.csv`;
    
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => setExportLoading(false), 500);
  };

  // Sort payroll data by employee name
  const sortedPayrollData = [...payrollData].sort((a, b) => a.employeeName.localeCompare(b.employeeName));
  
  // Calculate totals
  const totalPayAll = payrollData.reduce((sum, data) => sum + data.totalPay, 0);
  const totalHoursAll = payrollData.reduce((sum, data) => sum + data.totalHours, 0);
  const totalShiftsAll = payrollData.reduce((sum, data) => sum + data.shiftCount, 0);
  
  // Display for dates
  const formattedStartDate = format(startDate, 'MMMM d, yyyy');
  const formattedEndDate = format(endDate, 'MMMM d, yyyy');

  return (
    <Card variant="outlined" className="payroll-report">
      <CardHeader
        title={
          <Typography variant="h6" fontWeight="bold">
            {employeeId ? "Employee Pay Report" : "Payroll Report"}
          </Typography>
        }
        subheader={
          <Typography variant="body2" color="text.secondary">
            {formattedStartDate} - {formattedEndDate}
          </Typography>
        }
        action={
          <Button
            variant="contained"
            color="primary"
            startIcon={<DownloadIcon />}
            onClick={handleExportCSV}
            disabled={payrollData.length === 0 || exportLoading}
            size="small"
          >
            {exportLoading ? "Exporting..." : "Export CSV"}
          </Button>
        }
      />
      
      <Divider />
      
      <CardContent>
        <Box mb={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: '150px' }}>
              <InputLabel id="time-range-label">Time Range</InputLabel>
              <Select
                labelId="time-range-label"
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value)}
              >
                {timeRangeOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            {timeRange === 'custom' && (
              <>
                <TextField
                  label="Start Date"
                  type="date"
                  value={startDateString}
                  onChange={(e) => setStartDateString(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
                <TextField
                  label="End Date"
                  type="date"
                  value={endDateString}
                  onChange={(e) => setEndDateString(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  size="small"
                />
              </>
            )}
            
            <Tooltip title="Refresh Data">
              <IconButton 
                color="primary" 
                onClick={() => setLoading(true)}
                size="small"
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
        
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : payrollData.length === 0 ? (
          <Alert severity="info">
            No shift data available for the selected time period
            {employeeId ? " and employee" : ""}.
          </Alert>
        ) : (
          <>
            {/* Summary Cards */}
            <Box 
              display="flex" 
              flexWrap="wrap" 
              gap={2} 
              mb={3}
              sx={{ flexDirection: { xs: 'column', sm: 'row' } }}
            >
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 2, 
                  flex: 1, 
                  bgcolor: 'primary.light', 
                  color: 'primary.contrastText',
                  borderRadius: 2
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <PersonIcon sx={{ mr: 1 }} />
                  <Typography variant="subtitle2">
                    {employeeId ? "Employee" : "Employees"}
                  </Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold">
                  {employeeId ? "1" : payrollData.length}
                </Typography>
              </Paper>
              
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 2, 
                  flex: 1, 
                  bgcolor: 'success.light', 
                  color: 'success.contrastText',
                  borderRadius: 2
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <AccessTimeIcon sx={{ mr: 1 }} />
                  <Typography variant="subtitle2">Total Hours</Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold">
                  {totalHoursAll.toFixed(2)}
                </Typography>
              </Paper>
              
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 2, 
                  flex: 1, 
                  bgcolor: 'warning.light', 
                  color: 'warning.contrastText',
                  borderRadius: 2
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <CalendarIcon sx={{ mr: 1 }} />
                  <Typography variant="subtitle2">Total Shifts</Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold">
                  {totalShiftsAll}
                </Typography>
              </Paper>
              
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 2, 
                  flex: 1, 
                  bgcolor: 'error.light', 
                  color: 'error.contrastText',
                  borderRadius: 2
                }}
              >
                <Box display="flex" alignItems="center" mb={1}>
                  <MoneyIcon sx={{ mr: 1 }} />
                  <Typography variant="subtitle2">Total Pay</Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold">
                  £{totalPayAll.toFixed(2)}
                </Typography>
              </Paper>
            </Box>
            
            {/* Detailed Table */}
            {(!employeeId || sortedPayrollData.length > 1) && (
              <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Employee</TableCell>
                      <TableCell>Roles</TableCell>
                      <TableCell align="right">Pay Rate (£)</TableCell>
                      <TableCell align="right">Hours</TableCell>
                      <TableCell align="right">Shifts</TableCell>
                      <TableCell align="right">Total Pay (£)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortedPayrollData.map((data) => (
                      <TableRow key={data.employeeId.toString()} hover>
                        <TableCell>{data.employeeName}</TableCell>
                        <TableCell>
                          <Box display="flex" gap={0.5}>
                            {data.roles.map((role, index) => (
                              <Box
                                key={index}
                                sx={{
                                  display: 'inline-block',
                                  bgcolor: data.roleColors[index],
                                  borderRadius: '4px',
                                  px: 1,
                                  py: 0.25,
                                  fontSize: '0.75rem',
                                  fontWeight: 500
                                }}
                              >
                                {role}
                              </Box>
                            ))}
                          </Box>
                        </TableCell>
                        <TableCell align="right">{data.payrate.toFixed(2)}</TableCell>
                        <TableCell align="right">{data.totalHours.toFixed(2)}</TableCell>
                        <TableCell align="right">{data.shiftCount}</TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold">
                            £{data.totalPay.toFixed(2)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default PayrollReport; 