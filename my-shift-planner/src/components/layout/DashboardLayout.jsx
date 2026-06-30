import React, { useState, useEffect } from 'react';
import { styled } from '@mui/material/styles';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Stack,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  Home as HomeIcon,
  CalendarMonth as CalendarIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  NavigateBefore as PrevIcon,
  NavigateNext as NextIcon,
  Today as TodayIcon,
  Publish as PublishIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  BarChart as ChartIcon,
  EventBusy as EventBusyIcon,
  AutoAwesome as AiIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  BeachAccess as HolidayIcon,
  SwapHoriz as SwapIcon,
  Logout as LogoutIcon,
  Store as StoreIcon,
  TrendingUp as ForecastTopIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useRestaurantContext } from '../../context/RestaurantContext';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { startOfWeek, format, addWeeks, subWeeks } from 'date-fns';
import { useQuery } from "@tanstack/react-query";
import api from "../../services/api";

const drawerWidth = 240;

const Main = styled('main', { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    flexGrow: 1,
    padding: theme.spacing(0), // Remove padding for full-page content
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: `-${drawerWidth}px`,
    height: '100vh', // Use viewport height instead of percentage
    display: 'flex', // Use flexbox
    flexDirection: 'column', // Stack children vertically
    overflow: 'hidden', // Hide overflow
    ...(open && {
      transition: theme.transitions.create('margin', {
        easing: theme.transitions.easing.easeOut,
        duration: theme.transitions.duration.enteringScreen,
      }),
      marginLeft: 0,
    }),
  }),
);

const AppBarStyled = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  transition: theme.transitions.create(['margin', 'width'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: `${drawerWidth}px`,
    transition: theme.transitions.create(['margin', 'width'], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}));

const StyledDatePicker = styled(DatePicker)(({ theme }) => ({
  padding: theme.spacing(1, 1.5),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  height: 36,
  fontSize: '0.875rem',
}));

const baseMenuItems = [
  { text: 'Home', icon: <HomeIcon />, path: '/' },
  { text: 'Rota Planner', icon: <CalendarIcon />, path: '/rotaPlanner' },
  { text: 'Employees', icon: <PeopleIcon />, path: '/employees' },
  { text: 'Unavailability', icon: <EventBusyIcon />, path: '/unavailability' },
  { text: 'Holidays', icon: <HolidayIcon />, path: '/holidays' },
  { text: 'Shift Swaps', icon: <SwapIcon />, path: '/shift-swaps' },
];

const managerItems = [
  { text: 'Forecast', icon: <ForecastTopIcon />, path: '/forecast' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
];

const superAdminItems = [
  { text: 'Restaurants', icon: <StoreIcon />, path: '/restaurants' },
];

// Create custom events
const COPY_WEEK_EVENT = 'rota-copy-week';
const DELETE_WEEK_EVENT = 'rota-delete-week';
const PUBLISH_EVENT = 'rota-publish';
const SEARCH_EVENT = 'rota-search';
const FILTER_ROLE_EVENT = 'rota-filter-role';
const FILTER_UNAVAILABILITY_EVENT = 'rota-filter-unavailability';
const TOGGLE_FORECAST_EVENT = 'rota-toggle-forecast';
const AI_SUGGEST_EVENT = 'rota-ai-suggest';
const TOGGLE_FULLSCREEN_EVENT = 'rota-toggle-fullscreen';

// Custom context for sharing state
export const RotaPlannerContext = React.createContext({
  currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 1 }),
  selectedWeekStart: null,
  searchTerm: '',
  roleFilter: 'all',
  hideUnavailability: false,
  roles: [],
  showForecast: true,
  isFullscreen: false,
});

const DashboardLayout = ({ children }) => {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, isSuperAdmin, canManage } = useAuth();
  const { restaurants, activeRestaurant, setActiveRestaurantId } = useRestaurantContext();

  const menuItems = [
    ...baseMenuItems,
    ...(canManage ? managerItems : []),
    ...(isSuperAdmin ? superAdminItems : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  // State for rota planner functionalities
  const [currentWeekStart, setCurrentWeekStart] = useState(() => 
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [selectedWeekStart, setSelectedWeekStart] = useState(null);
  // New state for search and filter
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [hideUnavailability, setHideUnavailability] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showForecast, setShowForecast] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { data: rawRoles = [] } = useQuery({ queryKey: ['roles'], queryFn: () => api.get('/roles').then(r => r.data) });
  const roles = rawRoles.map(r => ({ id: r._id, name: r.name, color: r.color }));

  const isRotaPlanner = location.pathname === '/rotaPlanner';

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const handlePrevWeek = () => {
    setCurrentWeekStart(prevDate => subWeeks(prevDate, 1));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart(prevDate => addWeeks(prevDate, 1));
  };

  const handleToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  const handleSetWeek = () => {
    if (selectedWeekStart) {
      setCurrentWeekStart(selectedWeekStart);
    }
  };

  const handleCopyWeek = () => {
    // Dispatch custom event that will be handled in the RotaPlanner component
    document.dispatchEvent(new CustomEvent(COPY_WEEK_EVENT));
  };

  const handleDeleteWeek = () => {
    // Dispatch custom event that will be handled in the RotaPlanner component
    document.dispatchEvent(new CustomEvent(DELETE_WEEK_EVENT));
  };

  const handlePublish = () => {
    // Dispatch custom event that will be handled in the RotaPlanner component
    document.dispatchEvent(new CustomEvent(PUBLISH_EVENT));
  };

  const handleAiSuggest = () => {
    document.dispatchEvent(new CustomEvent(AI_SUGGEST_EVENT));
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    document.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: e.target.value }));
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
    document.dispatchEvent(new CustomEvent(FILTER_ROLE_EVENT, { detail: e.target.value }));
  };

  const handleUnavailabilityFilter = (e) => {
    setHideUnavailability(e.target.checked);
    document.dispatchEvent(new CustomEvent(FILTER_UNAVAILABILITY_EVENT, { detail: e.target.checked }));
  };

  const toggleFilters = () => {
    setShowFilters(prev => !prev);
  };

  const toggleForecast = () => {
    setShowForecast(prev => !prev);
    document.dispatchEvent(new CustomEvent(TOGGLE_FORECAST_EVENT, { detail: !showForecast }));
  };

  const toggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (next) setOpen(false);
    document.dispatchEvent(new CustomEvent(TOGGLE_FULLSCREEN_EVENT, { detail: next }));
  };

  // Context value includes only the state, not the handlers
  const contextValue = {
    currentWeekStart,
    selectedWeekStart,
    searchTerm,
    roleFilter,
    hideUnavailability,
    roles,
    showForecast,
    isFullscreen,
  };

  return (
    <RotaPlannerContext.Provider value={contextValue}>
      <Box sx={{ display: 'flex', height: '100%' }}>
        <AppBarStyled position="fixed" open={open}>
          <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                onClick={handleDrawerOpen}
                edge="start"
                sx={{ mr: 2, ...(open && { display: 'none' }) }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" noWrap component="div">
                Shift Planner
              </Typography>
              {restaurants.length > 0 && (
                <FormControl size="small" sx={{ ml: 2, minWidth: 160 }}>
                  <Select
                    value={activeRestaurant?._id || ''}
                    onChange={e => setActiveRestaurantId(e.target.value)}
                    displayEmpty
                    sx={{
                      color: 'inherit',
                      '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.4)' },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.7)' },
                      '.MuiSvgIcon-root': { color: 'inherit' },
                      fontSize: '0.875rem',
                    }}
                  >
                    {restaurants.map(r => (
                      <MenuItem key={r._id} value={r._id}>{r.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Box>
            
            {isRotaPlanner && (
              <Stack direction="row" spacing={1} sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton color="inherit" onClick={handlePrevWeek} size="small">
                  <PrevIcon />
                </IconButton>
                
                <Typography variant="body2" sx={{ mx: 1, minWidth: 80, textAlign: 'center' }}>
                  {format(currentWeekStart, 'dd/MM/yyyy')}
                </Typography>
                
                <IconButton color="inherit" onClick={handleNextWeek} size="small">
                  <NextIcon />
                </IconButton>
                
                <Button 
                  variant="outlined" 
                  color="inherit" 
                  startIcon={<TodayIcon />}
                  onClick={handleToday}
                  size="small"
                  sx={{ ml: 2 }}
                >
                  Today
                </Button>
                
                <StyledDatePicker
                  selected={selectedWeekStart}
                  onChange={date => {
                    if (!date) return;
                    const monday = startOfWeek(date, { weekStartsOn: 1 });
                    setSelectedWeekStart(monday);
                    setCurrentWeekStart(monday);
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="Jump to week"
                  showWeekNumbers
                  calendarStartDay={1}
                />
                
                <Button 
                  variant="outlined"
                  color="inherit"
                  onClick={handleSetWeek}
                  disabled={!selectedWeekStart}
                  size="small"
                >
                  Set Week
                </Button>
                
                <Button 
                  variant="outlined"
                  color="inherit"
                  onClick={handleCopyWeek}
                  disabled={!selectedWeekStart}
                  size="small"
                >
                  Copy Week
                </Button>
                <Button 
                  variant="contained"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={handleDeleteWeek}
                  size="small"
                  sx={{ 
                    fontWeight: 500,
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  Erase Shifts
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<AiIcon />}
                  onClick={handleAiSuggest}
                  size="small"
                  sx={{
                    fontWeight: 500,
                    boxShadow: 2,
                    '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' }
                  }}
                >
                  AI Suggest
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<PublishIcon />}
                  onClick={handlePublish}
                  size="small"
                  sx={{ 
                    ml: 2,
                    fontWeight: 500,
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  Publish
                </Button>
                <IconButton 
                  color="inherit" 
                  onClick={toggleFilters} 
                  size="small" 
                  sx={{ ml: 2 }}
                  title="Toggle search and filters"
                >
                  <FilterIcon />
                </IconButton>
                <IconButton
                  color="inherit"
                  onClick={toggleForecast}
                  size="small"
                  title="Toggle sales forecast"
                  sx={{
                    backgroundColor: showForecast ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  }}
                >
                  <ChartIcon />
                </IconButton>
                <IconButton
                  color="inherit"
                  onClick={toggleFullscreen}
                  size="small"
                  title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen rota'}
                  sx={{
                    backgroundColor: isFullscreen ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  }}
                >
                  {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                </IconButton>
              </Stack>
            )}
            <Tooltip title="Logout">
              <IconButton color="inherit" onClick={handleLogout} size="small" sx={{ ml: 'auto' }}>
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Toolbar>
          
          {/* Search and Filter Toolbar - only shows when filters are toggled on */}
          {isRotaPlanner && showFilters && (
            <Toolbar variant="dense" sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', py: 0.5 }}>
              <Stack 
                direction="row" 
                spacing={2} 
                sx={{ 
                  width: '100%', 
                  alignItems: 'center',
                  px: 1
                }}
              >
                <TextField
                  placeholder="Search employees..."
                  value={searchTerm}
                  onChange={handleSearch}
                  size="small"
                  sx={{ 
                    minWidth: 200,
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: 1,
                    '& .MuiOutlinedInput-root': {
                      height: 38
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                
                <FormControl 
                  size="small" 
                  sx={{ 
                    minWidth: 150,
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: 1,
                    '& .MuiOutlinedInput-root': {
                      height: 38
                    }
                  }}
                >
                  <InputLabel id="role-filter-label">Filter by Role</InputLabel>
                  <Select
                    labelId="role-filter-label"
                    value={roleFilter}
                    label="Filter by Role"
                    onChange={handleRoleFilter}
                  >
                    <MenuItem value="all">All Roles</MenuItem>
                    {roles.map(role => (
                      <MenuItem key={role.id} value={role.id.toString()}>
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
                
                <FormControlLabel
                  control={
                    <Switch 
                      checked={hideUnavailability} 
                      onChange={handleUnavailabilityFilter}
                      size="small"
                      sx={{ 
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: 'primary.main',
                        }
                      }}
                    />
                  }
                  label="Hide Rejected Unavailabilities"
                  sx={{ color: 'white' }}
                />
              </Stack>
            </Toolbar>
          )}
        </AppBarStyled>
        <Drawer
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
          variant="persistent"
          anchor="left"
          open={open}
        >
          <DrawerHeader>
            <IconButton onClick={handleDrawerClose}>
              <ChevronLeftIcon />
            </IconButton>
          </DrawerHeader>
          <Divider />
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={location.pathname === item.path}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Drawer>
        <Main open={open}>
          <DrawerHeader />
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column',
            height: 'calc(100vh - 64px)', // Subtract the AppBar height
            overflow: 'hidden',
            position: 'relative',
            '& > *': { // Target direct children
              flexGrow: 1, 
              overflow: 'auto',
              height: '100%'
            }
          }}>
            {children}
          </Box>
        </Main>
      </Box>
    </RotaPlannerContext.Provider>
  );
};

export default DashboardLayout; 