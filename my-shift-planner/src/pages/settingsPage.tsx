import React, { useContext, useEffect, useState } from 'react';
import {
  Box, Typography, Divider, Switch, Card, CardContent,
  TextField, Button, Alert, CircularProgress, Snackbar, IconButton, MenuItem, Select,
  FormControl, InputLabel, InputAdornment,
} from '@mui/material';
import { DarkMode as DarkModeIcon, LightMode as LightModeIcon, Save as SaveIcon } from '@mui/icons-material';
import { ThemeContext } from '../theme/ThemeProvider';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useUpdateRestaurant } from '../hooks/useRestaurants';
import { useAuth } from '../context/AuthContext';
import { ApiRestaurant, OpeningHoursDay } from '../services/restaurantService';
import './settingsPage.scss';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
type Day = typeof DAYS[number];

const TIMEZONES = [
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid',
  'America/New_York', 'America/Chicago', 'America/Los_Angeles',
  'Australia/Sydney', 'Asia/Dubai',
];

const emptyHours = (): Record<Day, OpeningHoursDay> =>
  Object.fromEntries(DAYS.map(d => [d, { open: '', close: '' }])) as Record<Day, OpeningHoursDay>;

const SettingsPage: React.FC = () => {
  const { mode, toggleTheme } = useContext(ThemeContext);
  const { canManage } = useAuth();
  const { activeRestaurant } = useRestaurantContext();
  const updateRestaurant = useUpdateRestaurant();

  const [venue, setVenue] = useState({
    name: '', phone: '', email: '', timezone: 'Europe/London',
    defaultBreakDuration: 30, line1: '', city: '', postcode: '', country: 'UK',
  });
  const [hours, setHours] = useState<Record<Day, OpeningHoursDay>>(emptyHours());
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  useEffect(() => {
    if (!activeRestaurant) return;
    setVenue({
      name: activeRestaurant.name ?? '',
      phone: activeRestaurant.phone ?? '',
      email: activeRestaurant.email ?? '',
      timezone: activeRestaurant.timezone ?? 'Europe/London',
      defaultBreakDuration: activeRestaurant.defaultBreakDuration ?? 30,
      line1: activeRestaurant.address?.line1 ?? '',
      city: activeRestaurant.address?.city ?? '',
      postcode: activeRestaurant.address?.postcode ?? '',
      country: activeRestaurant.address?.country ?? 'UK',
    });
    const h = emptyHours();
    for (const day of DAYS) {
      const src = (activeRestaurant as any).openingHours?.[day];
      if (src) h[day] = { open: src.open ?? '', close: src.close ?? '' };
    }
    setHours(h);
  }, [activeRestaurant]);

  const handleVenueChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setVenue(v => ({ ...v, [field]: e.target.value }));

  const handleHoursChange = (day: Day, field: 'open' | 'close') => (e: React.ChangeEvent<HTMLInputElement>) =>
    setHours(h => ({ ...h, [day]: { ...h[day], [field]: e.target.value } }));

  const handleSave = async () => {
    if (!activeRestaurant) return;
    const payload: Partial<ApiRestaurant> = {
      name: venue.name,
      phone: venue.phone,
      email: venue.email,
      timezone: venue.timezone,
      defaultBreakDuration: Number(venue.defaultBreakDuration),
      address: { line1: venue.line1, city: venue.city, postcode: venue.postcode, country: venue.country },
      openingHours: hours,
    };
    try {
      await updateRestaurant.mutateAsync({ id: activeRestaurant._id, payload });
      setSnackbar({ open: true, message: 'Venue settings saved.', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Failed to save settings.', severity: 'error' });
    }
  };

  const SaveButton = () => (
    <Button
      variant="contained"
      startIcon={updateRestaurant.isPending ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
      onClick={handleSave}
      disabled={updateRestaurant.isPending}
      size="small"
    >
      Save
    </Button>
  );

  return (
    <Box className="settings-page" p={3}>
      <Typography variant="h5" fontWeight="bold" mb={3}>Settings</Typography>

      {/* Appearance */}
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Appearance</Typography>
          <Divider sx={{ mb: 2 }} />
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton color={mode === 'dark' ? 'default' : 'primary'}><LightModeIcon /></IconButton>
            <Switch checked={mode === 'dark'} onChange={toggleTheme} color="primary" />
            <IconButton color={mode === 'dark' ? 'primary' : 'default'}><DarkModeIcon /></IconButton>
            <Typography variant="body2" color="text.secondary">
              {mode === 'dark' ? 'Dark mode active' : 'Light mode active'}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {!canManage ? (
        <Alert severity="info">Venue settings are only available to managers and above.</Alert>
      ) : !activeRestaurant ? (
        <Alert severity="info">Select an active venue to manage its settings.</Alert>
      ) : (
        <>
          {/* Venue Details */}
          <Card elevation={3} sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">Venue Details</Typography>
                <SaveButton />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <TextField label="Venue Name" value={venue.name} onChange={handleVenueChange('name')} sx={{ flex: '1 1 250px' }} size="small" />
                <TextField label="Phone" value={venue.phone} onChange={handleVenueChange('phone')} sx={{ flex: '1 1 180px' }} size="small" />
                <TextField label="Email" value={venue.email} onChange={handleVenueChange('email')} sx={{ flex: '1 1 220px' }} size="small" />
                <FormControl size="small" sx={{ flex: '1 1 200px' }}>
                  <InputLabel>Timezone</InputLabel>
                  <Select
                    value={venue.timezone}
                    label="Timezone"
                    onChange={e => setVenue(v => ({ ...v, timezone: e.target.value }))}
                  >
                    {TIMEZONES.map(tz => <MenuItem key={tz} value={tz}>{tz}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField
                  label="Default Break"
                  type="number"
                  value={venue.defaultBreakDuration}
                  onChange={handleVenueChange('defaultBreakDuration')}
                  sx={{ flex: '1 1 140px' }}
                  size="small"
                  InputProps={{ endAdornment: <InputAdornment position="end">min</InputAdornment> }}
                />
              </Box>

              <Typography variant="subtitle2" mt={3} mb={1} color="text.secondary">Address</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <TextField label="Address line 1" value={venue.line1} onChange={handleVenueChange('line1')} sx={{ flex: '1 1 280px' }} size="small" />
                <TextField label="City" value={venue.city} onChange={handleVenueChange('city')} sx={{ flex: '1 1 160px' }} size="small" />
                <TextField label="Postcode" value={venue.postcode} onChange={handleVenueChange('postcode')} sx={{ flex: '1 1 120px' }} size="small" />
                <TextField label="Country" value={venue.country} onChange={handleVenueChange('country')} sx={{ flex: '1 1 120px' }} size="small" />
              </Box>
            </CardContent>
          </Card>

          {/* Opening Hours */}
          <Card elevation={3} sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">Opening Hours</Typography>
                <SaveButton />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {DAYS.map(day => (
                  <Box key={day} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography sx={{ width: 100, textTransform: 'capitalize', flexShrink: 0 }}>{day}</Typography>
                    <TextField
                      label="Open"
                      type="time"
                      size="small"
                      value={hours[day]?.open ?? ''}
                      onChange={handleHoursChange(day, 'open')}
                      sx={{ width: 140 }}
                      InputLabelProps={{ shrink: true }}
                    />
                    <Typography color="text.secondary">–</Typography>
                    <TextField
                      label="Close"
                      type="time"
                      size="small"
                      value={hours[day]?.close ?? ''}
                      onChange={handleHoursChange(day, 'close')}
                      sx={{ width: 140 }}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SettingsPage; 