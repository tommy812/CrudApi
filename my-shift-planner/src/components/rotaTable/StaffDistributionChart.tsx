import React, { useMemo, useState, useRef, useEffect } from "react";
import { Shift, Role } from "../../types/types";
import { format } from "date-fns";
import { 
  LineChart, 
  Line, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis,
  YAxis,
  TooltipProps
} from "recharts";
import { Tooltip as MUITooltip, Box, Typography } from "@mui/material";
import { Info } from "@mui/icons-material";
import ReactDOM from "react-dom";

interface StaffDistributionChartProps {
  date: Date;
  shifts: Shift[];
  roles?: Role[];
}

interface HourlyData {
  hour: number;
  display: string;
  total: number;
  [key: string]: number | string; // For role-specific counts
}

interface TooltipInfo {
  show: boolean;
  x: number;
  y: number;
  hourData: HourlyData;
  label: string;
}

// Function to ensure colors are visible but have more intensity
const enhanceColor = (color: string | undefined): string => {
  // If no color or default, return a specific color
  if (!color || color === '#ccc') {
    return '#444';
  }

  // If color is already in hex format
  if (color.startsWith('#')) {
    // Parse RGB values
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    
    // Increase saturation and ensure sufficient darkness for visibility
    const avg = (r + g + b) / 3;
    let newR = r;
    let newG = g;
    let newB = b;
    
    // Increase saturation by pushing values further from the average
    if (r > avg) newR = Math.min(255, r * 1.2);
    else newR = Math.max(0, r * 0.8);
    
    if (g > avg) newG = Math.min(255, g * 1.2);
    else newG = Math.max(0, g * 0.8);
    
    if (b > avg) newB = Math.min(255, b * 1.2);
    else newB = Math.max(0, b * 0.8);
    
    // Ensure sufficient darkness for visibility
    if (newR > 200 && newG > 200 && newB > 200) {
      const factor = 0.7;
      newR *= factor;
      newG *= factor;
      newB *= factor;
    }
    
    // Ensure proper padding for hex values
    const hexR = Math.floor(newR).toString(16).padStart(2, '0');
    const hexG = Math.floor(newG).toString(16).padStart(2, '0');
    const hexB = Math.floor(newB).toString(16).padStart(2, '0');
    
    return `#${hexR}${hexG}${hexB}`;
  }
  
  return color;
};

// Constants for styling and configuration
const TOOLTIP_Z_INDEX = 9999999;
const CHART_HOURS_START = 6; // 6am
const CHART_HOURS_END = 24; // Midnight
const CHART_HOURS_COUNT = CHART_HOURS_END - CHART_HOURS_START;

const StaffDistributionChart: React.FC<StaffDistributionChartProps> = ({ 
  date, 
  shifts,
  roles = []
}) => {
  // Custom tooltip state management
  const [tooltipInfo, setTooltipInfo] = useState<TooltipInfo | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  
  // Format the date to match the shiftDate format in the shifts array
  const dateStr = format(date, "yyyy-MM-dd");
  
  // Prepare enhanced colors for each role - memoized for performance
  const roleColors = useMemo(() => {
    return roles.reduce<Record<number, string>>((colors, role) => {
      colors[role.id] = enhanceColor(role.color);
      return colors;
    }, {});
  }, [roles]);
  
  // Prepare hourly distribution data by role
  const distributionData = useMemo(() => {
    // Get all shifts for this date
    const dayShifts = shifts.filter(shift => shift.shiftDate === dateStr);
    
    // Initialize hours (6am to midnight)
    const hourlyCount: HourlyData[] = Array(CHART_HOURS_COUNT).fill(0).map((_, i) => {
      const hour = i + CHART_HOURS_START;
      const hourObj: HourlyData = {
        hour,
        display: `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'am' : 'pm'}`,
        total: 0
      };
      
      // Add a count property for each role
      roles.forEach(role => {
        hourObj[`role_${role.id}`] = 0;
      });
      
      return hourObj;
    });
    
    // Count staff for each hour by role
    dayShifts.forEach(shift => {
      if (!shift.startTime || !shift.endTime) return;
      
      const [startHour, startMinute] = shift.startTime.split(":").map(Number);
      const [endHour, endMinute] = shift.endTime.split(":").map(Number);
      
      // Count each hour this person is working - as exact blocks
      for (let hour = CHART_HOURS_START; hour < CHART_HOURS_END; hour++) {
        const index = hour - CHART_HOURS_START;
        
        // Only count if within the shift hours
        const isWithinShift = (hour > startHour || (hour === startHour && startMinute <= 30)) && 
                             (hour < endHour || (hour === endHour && endMinute >= 30));
        
        if (isWithinShift) {
          // Increment total staff count
          hourlyCount[index].total++;
          
          // Increment the relevant role count
          const roleKey = `role_${shift.employeeRole}`;
          if (shift.employeeRole && roleKey in hourlyCount[index]) {
            hourlyCount[index][roleKey] = (hourlyCount[index][roleKey] as number) + 1;
          }
        }
      }
    });
    
    return hourlyCount;
  }, [dateStr, shifts, roles]);
  
  // Calculate total staff-hours for the day
  const totalStaffHours = useMemo(() => {
    const dayShifts = shifts.filter(shift => shift.shiftDate === dateStr);
    
    return dayShifts.reduce((total, shift) => {
      if (!shift.startTime || !shift.endTime) return total;
      
      const [startHour, startMinute] = shift.startTime.split(":").map(Number);
      const [endHour, endMinute] = shift.endTime.split(":").map(Number);
      
      const startTotalMinutes = startHour * 60 + startMinute;
      const endTotalMinutes = endHour * 60 + endMinute;
      
      // Calculate shift duration in hours (accounting for breaks)
      const durationHours = (endTotalMinutes - startTotalMinutes - (shift.breakDuration || 0)) / 60;
      return total + durationHours;
    }, 0);
  }, [dateStr, shifts]);
  
  // Format total staff hours to 1 decimal place
  const formattedTotalStaffHours = Math.round(totalStaffHours * 10) / 10;
  
  // Calculate role-specific information
  const roleStats = useMemo(() => {
    return roles.map(role => {
      const roleShifts = shifts.filter(
        shift => shift.shiftDate === dateStr && shift.employeeRole === role.id
      );
      
      const hours = roleShifts.reduce((total, shift) => {
        if (!shift.startTime || !shift.endTime) return total;
        
        const [startHour, startMinute] = shift.startTime.split(":").map(Number);
        const [endHour, endMinute] = shift.endTime.split(":").map(Number);
        
        const startTotalMinutes = startHour * 60 + startMinute;
        const endTotalMinutes = endHour * 60 + endMinute;
        
        const durationHours = (endTotalMinutes - startTotalMinutes - (shift.breakDuration || 0)) / 60;
        return total + durationHours;
      }, 0);
      
      // Find peak staffing time for this role
      let peakTime = null;
      let peakCount = 0;
      
      distributionData.forEach(hour => {
        const roleKey = `role_${role.id}`;
        const roleCount = hour[roleKey] as number || 0;
        if (roleCount > peakCount) {
          peakCount = roleCount;
          peakTime = hour.display;
        }
      });
      
      return {
        ...role,
        hours: Math.round(hours * 10) / 10,
        peakTime: peakCount > 0 ? { time: peakTime, count: peakCount } : null
      };
    });
  }, [dateStr, shifts, roles, distributionData]);
  
  // Find max count for setting Y axis
  const maxCount = Math.max(...distributionData.map(d => d.total), 1);
  
  // Build detailed tooltip content
  const detailedTooltip = (
    <Box>
      <Typography variant="caption">
        Staff distribution throughout the day
      </Typography>
      <Typography variant="caption" component="div">
        Total: {formattedTotalStaffHours} staff hours
      </Typography>
      {roleStats.map(role => (
        role.hours > 0 && (
          <Box key={role.id} sx={{ mt: 0.5, display: 'flex', alignItems: 'center' }}>
            <Box 
              component="span" 
              sx={{ 
                width: 8, 
                height: 8, 
                borderRadius: '50%', 
                bgcolor: roleColors[role.id] || '#555',
                display: 'inline-block',
                mr: 0.5
              }} 
            />
            <Typography variant="caption">
              {role.name}: {role.hours}hrs
              {role.peakTime && ` (Peak: ${role.peakTime.count} at ${role.peakTime.time})`}
            </Typography>
          </Box>
        )
      ))}
    </Box>
  );
  
  // Create portal container if it doesn't exist
  useEffect(() => {
    let tooltipRoot = document.getElementById('tooltip-root');
    if (!tooltipRoot) {
      tooltipRoot = document.createElement('div');
      tooltipRoot.id = 'tooltip-root';
      document.body.appendChild(tooltipRoot);
    }
    
    return () => {
      if (tooltipInfo) {
        setTooltipInfo(null);
      }
    };
  }, [tooltipInfo]);
  
  // Handle mouse leave to hide tooltip
  const handleMouseLeave = () => {
    setTooltipInfo(null);
  };
  
  // Custom tooltip content renderer via portal
  const CustomTooltip = ({ active, payload, label, coordinate }: TooltipProps<number, string> & { coordinate?: { x: number, y: number } }) => {
    useEffect(() => {
      if (active && payload && payload.length > 0) {
        const hourData = payload[0].payload as HourlyData;
        
        // Get the mouse position
        const x = coordinate?.x || 0;
        const y = coordinate?.y || 0;
        
        // Get chart position
        const chartRect = chartRef.current?.getBoundingClientRect();
        const offsetX = chartRect?.left || 0;
        const offsetY = chartRect?.top || 0;
        
        // Set tooltip info
        setTooltipInfo({
          show: true,
          x: offsetX + x,
          y: offsetY + y - 10, // Offset slightly above cursor
          hourData,
          label
        });
      } else {
        setTooltipInfo(null);
      }
    }, [active, payload, label, coordinate]);
    
    return null; // Don't render anything here - we'll use portal instead
  };
  
  // Render the tooltip content via portal
  const renderTooltipPortal = () => {
    if (!tooltipInfo || !tooltipInfo.show) return null;
    
    const portalRoot = document.getElementById('tooltip-root');
    if (!portalRoot) return null;
    
    const { hourData, label, x, y } = tooltipInfo;
    
    const content = (
      <div 
        style={{
          position: 'fixed',
          left: x,
          top: y,
          transform: 'translate(-50%, -100%)',
          backgroundColor: 'rgba(255, 255, 255, 0.98)',
          padding: '12px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          maxWidth: '220px',
          zIndex: TOOLTIP_Z_INDEX,
          pointerEvents: 'none'
        }}
      >
        <Typography 
          style={{ 
            fontWeight: 'bold', 
            display: 'block', 
            marginBottom: '6px', 
            fontSize: '0.9rem'
          }}
        >
          At {label}
        </Typography>
        
        <Typography 
          style={{ 
            display: 'block', 
            fontWeight: 'bold', 
            marginBottom: '8px', 
            fontSize: '0.85rem'
          }}
        >
          Total: {hourData.total} staff
        </Typography>
        
        {/* Show breakdown by role */}
        <div style={{ marginLeft: '4px' }}>
          {roles.map(role => {
            // Check if there's data for this role at this hour
            const roleKey = `role_${role.id}`;
            const count = (hourData[roleKey] as number) || 0;
            
            return (
              <div 
                key={role.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  marginBottom: '6px',
                  opacity: count > 0 ? 1 : 0.7
                }}
              >
                <div 
                  style={{ 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    backgroundColor: roleColors[role.id],
                    marginRight: '8px'
                  }} 
                />
                <span style={{ fontSize: '0.85rem' }}>
                  {role.name}: {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
    
    return ReactDOM.createPortal(content, portalRoot);
  };
  
  // Common props for the chart container
  const chartContainerProps = {
    ref: chartRef,
    onMouseLeave: handleMouseLeave
  };
  
  // If no shifts on this day, show a minimal display
  if (distributionData.every(d => d.total === 0)) {
    return (
      <Box 
        {...chartContainerProps}
        sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          height: '100%',
          color: '#999'
        }}
      >
        <Typography variant="caption">No shifts</Typography>
        {renderTooltipPortal()}
      </Box>
    );
  }
  
  // Line chart configuration common to all lines
  const commonLineProps = {
    type: "stepAfter" as const,
    strokeWidth: 1.5,
    connectNulls: true,
    dot: false
  };
  
  return (
    <Box 
      {...chartContainerProps}
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100%', 
        position: 'relative',
        pt: 0.5
      }}
    >
      {/* Small info icon in corner with tooltip */}
      <Box sx={{ position: 'absolute', top: 2, right: 2, zIndex: 1 }}>
        <MUITooltip title={detailedTooltip}>
          <Info fontSize="small" sx={{ color: '#aaa', fontSize: '0.9rem' }} />
        </MUITooltip>
      </Box>
      
      {/* Main mini chart */}
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={distributionData}
          margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
          style={{ overflow: 'visible' }}
        >
          <XAxis 
            dataKey="display" 
            tick={false} 
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            domain={[0, maxCount + 1]}
            hide
          />
          <Tooltip 
            content={<CustomTooltip />}
            isAnimationActive={false}
            position={{ x: 0, y: 0 }}
          />
          
          {/* Draw a line for each role */}
          {roles.map(role => (
            <Line 
              key={role.id}
              {...commonLineProps}
              dataKey={`role_${role.id}`}
              name={`role_${role.id}`}
              stroke={roleColors[role.id]} 
              activeDot={{ r: 4, fill: roleColors[role.id], stroke: 'white', strokeWidth: 1.5 }}
            />
          ))}
          
          {/* Draw the total line */}
          <Line 
            {...commonLineProps}
            dataKey="total" 
            stroke="#222" 
            strokeDasharray="3 3"
            activeDot={{ r: 5, fill: "#222", stroke: 'white', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Render tooltip portal */}
      {renderTooltipPortal()}
    </Box>
  );
};

export default StaffDistributionChart; 