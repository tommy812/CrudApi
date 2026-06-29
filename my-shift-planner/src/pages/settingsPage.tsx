import React, { useContext } from 'react';
import { Box, Typography, Paper, Divider, Switch, FormControlLabel, Card, CardContent, IconButton } from '@mui/material';
import { DarkMode as DarkModeIcon, LightMode as LightModeIcon } from '@mui/icons-material';
import { ThemeContext } from '../theme/ThemeProvider';
import './settingsPage.scss';

const SettingsPage: React.FC = () => {
  const { mode, toggleTheme } = useContext(ThemeContext);
  const isDarkMode = mode === 'dark';

  return (
    <Box className="settings-page" p={3}>
      <Typography variant="h5" component="h1" fontWeight="bold" mb={3}>
        Settings
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mb: 3 }}>
        <Box sx={{ flex: 1 }}>
          <Card elevation={3} className="settings-card">
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                Appearance
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center">
                  <IconButton 
                    color={isDarkMode ? "default" : "primary"}
                    sx={{ mr: 1 }}
                  >
                    <LightModeIcon />
                  </IconButton>
                  <Typography variant="body1">
                    {isDarkMode ? "Light Mode" : "Light Mode (Active)"}
                  </Typography>
                </Box>
                
                <Switch
                  checked={isDarkMode}
                  onChange={toggleTheme}
                  color="primary"
                />
                
                <Box display="flex" alignItems="center">
                  <Typography variant="body1">
                    {isDarkMode ? "Dark Mode (Active)" : "Dark Mode"}
                  </Typography>
                  <IconButton 
                    color={isDarkMode ? "primary" : "default"}
                    sx={{ ml: 1 }}
                  >
                    <DarkModeIcon />
                  </IconButton>
                </Box>
              </Box>
              
              <Typography variant="body2" color="text.secondary" mt={2}>
                Choose your preferred theme. Dark mode can reduce eye strain in low-light environments.
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card elevation={3} className="settings-card">
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                Notifications
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Email notifications"
                sx={{ mb: 1, display: 'block' }}
              />
              
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Shift assignment alerts"
                sx={{ mb: 1, display: 'block' }}
              />
              
              <FormControlLabel
                control={<Switch defaultChecked />}
                label="Schedule change notifications"
                sx={{ mb: 1, display: 'block' }}
              />
              
              <Typography variant="body2" color="text.secondary" mt={2}>
                Configure which notifications you receive from the application.
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      <Box sx={{ width: '100%' }}>
        <Card elevation={3} className="settings-card">
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              System Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
              <Box sx={{ minWidth: '200px', flex: '1 1 calc(50% - 16px)' }}>
                <Typography variant="body2" color="text.secondary">
                  Application Version
                </Typography>
                <Typography variant="body1">
                  1.0.0
                </Typography>
              </Box>
              
              <Box sx={{ minWidth: '200px', flex: '1 1 calc(50% - 16px)' }}>
                <Typography variant="body2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body1">
                  {new Date().toLocaleDateString()}
                </Typography>
              </Box>
              
              <Box sx={{ minWidth: '200px', flex: '1 1 calc(50% - 16px)' }}>
                <Typography variant="body2" color="text.secondary">
                  Database Status
                </Typography>
                <Typography variant="body1" color="success.main">
                  Connected
                </Typography>
              </Box>
              
              <Box sx={{ minWidth: '200px', flex: '1 1 calc(50% - 16px)' }}>
                <Typography variant="body2" color="text.secondary">
                  Storage Usage
                </Typography>
                <Typography variant="body1">
                  12.5 MB / 1 GB
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default SettingsPage; 