import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  ToggleButtonGroup, 
  ToggleButton, 
  Chip,
  Tooltip,
  IconButton,
  Collapse,
  LinearProgress,
  Divider,
  Tab,
  Tabs
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Tooltip as ChartTooltip,
  ReferenceLine
} from 'recharts';
import {
  AttachMoney as MoneyIcon,
  Group as StaffIcon,
  TrendingUp as ForecastIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Warning as WarningIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import { format, addDays, startOfWeek } from 'date-fns';
import StaffCostAnalysis from './StaffCostAnalysis';
import { useForecast } from '../../hooks/useForecast';
import { useRestaurantContext } from '../../context/RestaurantContext';

// Mock data for sales forecasts
// In a real application, this would come from your database
const generateMockSalesForecast = (startDate: Date) => {
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startDate, i));
  
  return weekDays.map(day => {
    const dayName = format(day, 'EEE');
    const dateStr = format(day, 'dd/MM');
    
    // Generate realistic sales patterns - weekends are busier
    let expectedSales = 0;
    let laborBudget = 0;
    
    switch(dayName) {
      case 'Sat':
        expectedSales = 4200 + Math.random() * 800;
        laborBudget = 680;
        break;
      case 'Sun':
        expectedSales = 3800 + Math.random() * 700;
        laborBudget = 620;
        break;
      case 'Fri':
        expectedSales = 3500 + Math.random() * 600;
        laborBudget = 580;
        break;
      default:
        expectedSales = 2200 + Math.random() * 500;
        laborBudget = 420;
    }
    
    return {
      day: dayName,
      date: dateStr,
      expectedSales: Math.round(expectedSales),
      laborBudget: laborBudget,
      fullDate: day
    };
  });
};

// Convert actual scheduled hours to labor cost
const calculateLaborCost = (
  salesForecast: any[], 
  shifts: any[], 
  employees: any[]
) => {
  return salesForecast.map(day => {
    const dateStr = format(day.fullDate, 'yyyy-MM-dd');
    
    // Find all shifts for this day
    const dayShifts = shifts.filter(shift => shift.shiftDate === dateStr);
    
    // Calculate labor cost for the day
    let laborCost = 0;
    dayShifts.forEach(shift => {
      const employee = employees.find(emp => emp.id === shift.employeeId);
      if (employee) {
        const shiftHours = calculateShiftHours(
          shift.startTime, 
          shift.endTime, 
          shift.breakDuration || 0
        );
        laborCost += shiftHours * employee.payrate;
      }
    });
    
    return {
      ...day,
      laborCost: Math.round(laborCost)
    };
  });
};

// Helper function to calculate shift hours
const calculateShiftHours = (startTime: string, endTime: string, breakDuration: number): number => {
  if (!startTime || !endTime) return 0;
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);
  const totalMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute) - breakDuration;
  return totalMinutes / 60;
};

interface SalesForecastPanelProps {
  startDate: Date;
  shifts: any[];
  employees: any[];
  roles?: any[]; // Add roles as an optional prop
}

const SalesForecastPanel: React.FC<SalesForecastPanelProps> = ({ 
  startDate,
  shifts,
  employees,
  roles = [] // Default to empty array
}) => {
  const [expanded, setExpanded] = useState(false);
  const [view, setView] = useState<'sales' | 'hours' | 'labor'>('sales');
  const [tabValue, setTabValue] = useState(0);
  
  const weekStartDate = startOfWeek(startDate, { weekStartsOn: 1 });
  const { activeRestaurant } = useRestaurantContext();
  const { data: savedForecast } = useForecast(activeRestaurant?._id, format(weekStartDate, 'yyyy-MM-dd'));

  // If the manager has saved a forecast for this week, use those numbers
  // deterministically. Otherwise fall back to the mock baseline.
  const hasSaved = !!savedForecast?.days?.some(d => d.salesForecast > 0);
  const baseForecast = generateMockSalesForecast(weekStartDate).map(day => {
    const dateStr = format(day.fullDate, 'yyyy-MM-dd');
    const saved = savedForecast?.days?.find(d => d.date === dateStr);
    if (hasSaved) {
      return { ...day, expectedSales: saved?.salesForecast ?? 0, laborBudget: Math.round((saved?.salesForecast ?? 0) * 0.16) };
    }
    return day;
  });
  const forecastWithLabor = calculateLaborCost(baseForecast, shifts, employees);
  
  // Calculate weekly totals
  const weeklyTotals = forecastWithLabor.reduce(
    (acc, day) => {
      acc.sales += day.expectedSales;
      acc.labor += day.laborCost;
      acc.budget += day.laborBudget;
      return acc;
    },
    { sales: 0, labor: 0, budget: 0 }
  );
  
  // Calculate labor as percentage of sales
  const laborPercentage = (weeklyTotals.labor / weeklyTotals.sales) * 100;
  const budgetPercentage = (weeklyTotals.budget / weeklyTotals.sales) * 100;
  const overBudget = weeklyTotals.labor > weeklyTotals.budget;
  
  const handleViewChange = (
    event: React.MouseEvent<HTMLElement>,
    newView: 'sales' | 'hours' | 'labor',
  ) => {
    if (newView !== null) {
      setView(newView);
    }
  };
  
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  
  // Create array of dates for the week
  const daysArray = Array.from({ length: 7 }, (_, i) => addDays(weekStartDate, i));
  
  return (
    <Paper 
      elevation={1}
      sx={{ 
        mb: 2, 
        overflow: 'hidden',
        borderRadius: 2,
        border: '1px solid #e0e0e0'
      }}
      className="forecast-panel"
    >
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        bgcolor: 'background.paper',
      }}
      className="panel-header"
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }} className="title">
          <ForecastIcon sx={{ mr: 1, color: '#1976d2' }} />
          <Typography variant="h6" component="h2">
            Sales Forecast & Labor Budget
          </Typography>
          
          {overBudget && (
            <Tooltip title="Labor cost exceeds budget">
              <Chip 
                icon={<WarningIcon />} 
                label="Over Budget" 
                color="error" 
                size="small"
                sx={{ ml: 2 }}
              />
            </Tooltip>
          )}
        </Box>
        
        <Box>
          <ToggleButtonGroup
            value={view}
            exclusive
            onChange={handleViewChange}
            size="small"
            sx={{ mr: 2 }}
          >
            <ToggleButton value="sales">
              <Tooltip title="Sales Forecast">
                <MoneyIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="labor">
              <Tooltip title="Labor Cost">
                <StaffIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
          
          <IconButton
            onClick={toggleExpanded}
            aria-expanded={expanded}
            aria-label="show more"
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </Box>
      
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box sx={{ p: 2 }} className="panel-content">
          <Tabs 
            value={tabValue} 
            onChange={handleTabChange} 
            sx={{ mb: 2 }}
            indicatorColor="primary"
          >
            <Tab 
              icon={<TimelineIcon />} 
              iconPosition="start" 
              label="Weekly Overview" 
            />
            <Tab 
              icon={<StaffIcon />} 
              iconPosition="start" 
              label="Daily Breakdown" 
            />
          </Tabs>

          {tabValue === 0 && (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={forecastWithLabor}
                  margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <ChartTooltip 
                    formatter={(value, name) => {
                      if (name === 'Expected Sales' || name === 'Labor Cost' || name === 'Labor Budget') {
                        return [`£${value}`, name];
                      }
                      return [value, name];
                    }}
                  />
                  <Legend />
                  
                  {view === 'sales' && (
                    <>
                      <Bar dataKey="expectedSales" name="Expected Sales" fill="#4caf50" />
                    </>
                  )}
                  
                  {view === 'labor' && (
                    <>
                      <Bar dataKey="laborCost" name="Labor Cost" fill="#f44336" />
                      <Bar dataKey="laborBudget" name="Labor Budget" fill="#2196f3" />
                    </>
                  )}
                </BarChart>
              </ResponsiveContainer>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ width: '32%' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Weekly Sales Forecast
                  </Typography>
                  <Typography variant="h5" color="success.main">
                    £{weeklyTotals.sales.toLocaleString()}
                  </Typography>
                </Box>
                
                <Box sx={{ width: '32%' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Labor Budget
                  </Typography>
                  <Typography variant="h5" color="primary.main">
                    £{weeklyTotals.budget.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Target: {budgetPercentage.toFixed(1)}% of sales
                  </Typography>
                </Box>
                
                <Box sx={{ width: '32%' }}>
                  <Typography variant="subtitle2" gutterBottom display="flex" alignItems="center">
                    Scheduled Labor Cost
                    {overBudget && (
                      <Tooltip title={`£${(weeklyTotals.labor - weeklyTotals.budget).toLocaleString()} over budget`}>
                        <WarningIcon 
                          fontSize="small" 
                          color="error" 
                          sx={{ ml: 1 }} 
                        />
                      </Tooltip>
                    )}
                  </Typography>
                  <Typography 
                    variant="h5" 
                    color={overBudget ? "error.main" : "success.main"}
                  >
                    £{weeklyTotals.labor.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Currently: {laborPercentage.toFixed(1)}% of sales
                  </Typography>
                  
                  <Box sx={{ mt: 1, width: '100%' }}>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((weeklyTotals.labor / weeklyTotals.budget) * 100, 100)}
                      color={overBudget ? "error" : "success"}
                      sx={{ height: 8, borderRadius: 1 }}
                    />
                  </Box>
                </Box>
              </Box>
            </>
          )}

          {tabValue === 1 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Daily Staff Cost Analysis
              </Typography>
              <Box sx={{ height: 400, overflowY: 'auto', pr: 1 }}>
                {daysArray.map(day => (
                  <StaffCostAnalysis
                    key={format(day, 'yyyy-MM-dd')}
                    date={day}
                    shifts={shifts}
                    employees={employees}
                    roles={roles}
                  />
                ))}
              </Box>
            </Box>
          )}
          
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              * This forecast is based on historical data and expected business patterns.
              Actual sales may vary. Labor budget is calculated using target labor percentage of sales.
            </Typography>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default SalesForecastPanel; 