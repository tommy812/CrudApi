import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  IconButton,
  Collapse,
  Badge
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { format } from 'date-fns';

// Helper function to calculate shift hours
const calculateShiftHours = (startTime: string, endTime: string, breakDuration: number): number => {
  if (!startTime || !endTime) return 0;
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);
  const totalMinutes = (endHour * 60 + endMinute) - (startHour * 60 + startMinute) - breakDuration;
  return totalMinutes / 60;
};

interface StaffCostAnalysisProps {
  date: Date;
  shifts: any[];
  employees: any[];
  roles: any[];
}

const StaffCostAnalysis: React.FC<StaffCostAnalysisProps> = ({ 
  date,
  shifts,
  employees,
  roles
}) => {
  const [expanded, setExpanded] = useState(false);
  
  const dateStr = format(date, 'yyyy-MM-dd');
  const dateDisplay = format(date, 'EEEE, MMMM d, yyyy');
  
  // Get shifts for this specific day
  const dayShifts = shifts.filter(shift => shift.shiftDate === dateStr);
  
  // Group shifts by role
  const shiftsByRole: Record<number, any[]> = {};
  
  roles.forEach(role => {
    shiftsByRole[role.id] = [];
  });
  
  dayShifts.forEach(shift => {
    const roleId = shift.employeeRole;
    if (shiftsByRole[roleId]) {
      shiftsByRole[roleId].push(shift);
    }
  });
  
  // Calculate role totals
  const roleTotals = roles.map(role => {
    const roleShifts = shiftsByRole[role.id] || [];
    let hours = 0;
    let cost = 0;
    
    roleShifts.forEach(shift => {
      const employee = employees.find(emp => emp.id === shift.employeeId);
      if (employee) {
        const shiftHours = calculateShiftHours(
          shift.startTime, 
          shift.endTime, 
          shift.breakDuration || 0
        );
        hours += shiftHours;
        cost += shiftHours * employee.payrate;
      }
    });
    
    return {
      roleId: role.id,
      roleName: role.name,
      roleColor: role.color,
      shiftCount: roleShifts.length,
      hours,
      cost
    };
  }).filter(role => role.shiftCount > 0);
  
  // Calculate day total
  const dayTotal = roleTotals.reduce(
    (acc, role) => {
      acc.hours += role.hours;
      acc.cost += role.cost;
      acc.shiftCount += role.shiftCount;
      return acc;
    },
    { hours: 0, cost: 0, shiftCount: 0 }
  );
  
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  
  return (
    <Paper elevation={1} sx={{ mb: 2, overflow: 'hidden', borderRadius: 2 }}>
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        bgcolor: 'background.paper',
        borderBottom: expanded ? '1px solid' : 'none',
        borderColor: 'divider'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="subtitle1" fontWeight="medium">
            {dateDisplay}
          </Typography>
          <Badge 
            badgeContent={dayTotal.shiftCount} 
            color="primary"
            sx={{ ml: 2 }}
          >
            <Typography variant="body2" color="text.secondary">
              Shifts
            </Typography>
          </Badge>
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Box sx={{ mr: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Total Hours:
            </Typography>
            <Typography variant="subtitle1" fontWeight="medium">
              {dayTotal.hours.toFixed(2)}
            </Typography>
          </Box>
          
          <Box sx={{ mr: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Total Cost:
            </Typography>
            <Typography variant="subtitle1" fontWeight="medium">
              £{dayTotal.cost.toFixed(2)}
            </Typography>
          </Box>
          
          <IconButton
            onClick={toggleExpanded}
            aria-expanded={expanded}
            aria-label="show more"
            size="small"
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </Box>
      
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box sx={{ p: 2 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Role</TableCell>
                  <TableCell align="center">Shifts</TableCell>
                  <TableCell align="right">Hours</TableCell>
                  <TableCell align="right">Cost</TableCell>
                  <TableCell align="right">% of Daily Cost</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {roleTotals.map((role) => (
                  <TableRow key={role.roleId}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            bgcolor: role.roleColor || '#ccc',
                            mr: 1
                          }}
                        />
                        {role.roleName}
                      </Box>
                    </TableCell>
                    <TableCell align="center">{role.shiftCount}</TableCell>
                    <TableCell align="right">{role.hours.toFixed(2)}</TableCell>
                    <TableCell align="right">£{role.cost.toFixed(2)}</TableCell>
                    <TableCell align="right">
                      {((role.cost / dayTotal.cost) * 100).toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow sx={{ '& td': { fontWeight: 'bold', borderTop: '2px solid #e0e0e0' } }}>
                  <TableCell>Total</TableCell>
                  <TableCell align="center">{dayTotal.shiftCount}</TableCell>
                  <TableCell align="right">{dayTotal.hours.toFixed(2)}</TableCell>
                  <TableCell align="right">£{dayTotal.cost.toFixed(2)}</TableCell>
                  <TableCell align="right">100%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
            <InfoIcon fontSize="small" color="action" sx={{ mr: 1 }} />
            <Typography variant="caption" color="text.secondary">
              This breakdown shows the cost distribution across different roles for this day.
              Use this information to optimize your staffing and control labor costs.
            </Typography>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default StaffCostAnalysis; 