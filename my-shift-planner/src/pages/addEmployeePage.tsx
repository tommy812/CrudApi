import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  Alert,
  SelectChangeEvent,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import { Role } from '../types/types';
import { useCreateEmployee } from '../hooks/useEmployees';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useRestaurantContext } from '../context/RestaurantContext';

import './addEmployeePage.scss';

const AddEmployeePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeRestaurant } = useRestaurantContext();
  const createEmployee = useCreateEmployee();

  const { data: rawRoles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get('/roles').then(r => r.data),
  });
  const roles: Role[] = rawRoles.map((r: any) => ({ id: r._id, name: r.name, color: r.color }));

  const [newEmployee, setNewEmployee] = useState({
    firstName: '',
    lastName: '',
    email: '',
    roles: [] as string[],
    payrate: 15,
    minHours: 16,
    profilePicture: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewEmployee({
      ...newEmployee,
      [e.target.name]: e.target.value,
    });
    
    // Clear error when field is edited
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
  };

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewEmployee({
      ...newEmployee,
      [e.target.name]: Number(e.target.value),
    });
    
    // Clear error when field is edited
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
  };

  const handleRoleChange = (event: SelectChangeEvent<string[]>) => {
    setNewEmployee({
      ...newEmployee,
      roles: event.target.value as string[],
    });
    
    // Clear error when field is edited
    if (errors.roles) {
      setErrors({
        ...errors,
        roles: '',
      });
    }
  };

  const getRoleName = (roleId: string): string => {
    const role = roles.find(r => String(r.id) === String(roleId));
    return role ? role.name : '';
  };

  const getRoleColor = (roleId: string): string => {
    const role = roles.find(r => String(r.id) === String(roleId));
    return role?.color || '#eee';
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!newEmployee.firstName?.trim()) newErrors.firstName = 'First name is required';
    if (!newEmployee.lastName?.trim())  newErrors.lastName  = 'Last name is required';
    if (!newEmployee.email?.trim())     newErrors.email     = 'Email is required';
    if (!newEmployee.roles || newEmployee.roles.length === 0) newErrors.roles = 'At least one role is required';
    if (!newEmployee.payrate || newEmployee.payrate <= 0) newErrors.payrate = 'Pay rate must be greater than 0';
    if (newEmployee.minHours === undefined || newEmployee.minHours < 0) newErrors.minHours = 'Minimum hours cannot be negative';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const nameParts = newEmployee.firstName.trim().split(' ');
      await createEmployee.mutateAsync({
        firstName: nameParts[0],
        lastName: newEmployee.lastName,
        email: newEmployee.email,
        jobRoles: newEmployee.roles,
        restaurants: activeRestaurant ? [activeRestaurant._id] : [],
        payrate: newEmployee.payrate,
        minHoursPerWeek: newEmployee.minHours,
        profilePicture: newEmployee.profilePicture || '',
        authRole: 'staff',
      } as any);
      setSubmitSuccess(true);
      setTimeout(() => navigate('/employees'), 1500);
    } catch (err: any) {
      setErrors({ submit: err?.response?.data?.message || 'Failed to save employee.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/employees');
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

  return (
    <Box className="add-employee-page" p={3}>
      <Box mb={3} display="flex" alignItems="center">
        <IconButton 
          onClick={handleGoBack}
          sx={{ mr: 2 }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" component="h1" fontWeight="bold">
          Add New Employee
        </Typography>
      </Box>

      {submitSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Employee added successfully! Redirecting to employee list...
        </Alert>
      )}

      <Paper elevation={2} sx={{ p: 3 }}>
        <Stack spacing={3}>
          {errors.submit && <Alert severity="error">{errors.submit}</Alert>}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="First Name"
              name="firstName"
              value={newEmployee.firstName}
              onChange={handleInputChange}
              required
              error={!!errors.firstName}
              helperText={errors.firstName}
              disabled={isSubmitting}
            />
            <TextField
              fullWidth
              label="Last Name"
              name="lastName"
              value={newEmployee.lastName}
              onChange={handleInputChange}
              required
              error={!!errors.lastName}
              helperText={errors.lastName}
              disabled={isSubmitting}
            />
          </Box>
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={newEmployee.email}
            onChange={handleInputChange}
            required
            error={!!errors.email}
            helperText={errors.email}
            disabled={isSubmitting}
          />
          
          <FormControl fullWidth error={!!errors.roles} required>
            <InputLabel id="roles-label">Roles</InputLabel>
            <Select
              labelId="roles-label"
              multiple
              name="roles"
              value={newEmployee.roles || [] as any}
              onChange={handleRoleChange as any}
              disabled={isSubmitting}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {(selected as string[]).map((roleId) => (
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
              )}
            >
              {roles.map((role) => (
                <MenuItem key={String(role.id)} value={String(role.id)}>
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
            {errors.roles && (
              <Typography variant="caption" color="error">
                {errors.roles}
              </Typography>
            )}
          </FormControl>
          
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
            <TextField
              fullWidth
              label="Pay Rate (£)"
              name="payrate"
              type="number"
              InputProps={{ inputProps: { min: 0, step: 0.5 } }}
              value={newEmployee.payrate || ''}
              onChange={handleNumberInputChange}
              required
              error={!!errors.payrate}
              helperText={errors.payrate}
              disabled={isSubmitting}
            />
            
            <TextField
              fullWidth
              label="Min Hours"
              name="minHours"
              type="number"
              InputProps={{ inputProps: { min: 0 } }}
              value={newEmployee.minHours || ''}
              onChange={handleNumberInputChange}
              required
              error={!!errors.minHours}
              helperText={errors.minHours}
              disabled={isSubmitting}
            />
          </Box>
          
          <TextField
            fullWidth
            label="Profile Picture URL"
            name="profilePicture"
            value={newEmployee.profilePicture || ''}
            onChange={handleInputChange}
            placeholder="Leave blank for default avatar"
            disabled={isSubmitting}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<CancelIcon />}
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              Add Employee
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
};

export default AddEmployeePage; 