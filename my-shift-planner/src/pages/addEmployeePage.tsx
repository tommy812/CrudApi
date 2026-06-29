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
import { mockEmployees, mockRoles } from '../mockData/mockData';
import { Employee, Role } from '../types/types';

import './addEmployeePage.scss';

const AddEmployeePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [roles] = useState<Role[]>(mockRoles);
  
  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({
    name: '',
    roles: [],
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

  const handleRoleChange = (event: SelectChangeEvent<number[]>) => {
    setNewEmployee({
      ...newEmployee,
      roles: event.target.value as number[],
    });
    
    // Clear error when field is edited
    if (errors.roles) {
      setErrors({
        ...errors,
        roles: '',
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

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!newEmployee.name?.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!newEmployee.roles || newEmployee.roles.length === 0) {
      newErrors.roles = 'At least one role is required';
    }
    
    if (newEmployee.payrate === undefined || newEmployee.payrate <= 0) {
      newErrors.payrate = 'Pay rate must be greater than 0';
    }
    
    if (newEmployee.minHours === undefined || newEmployee.minHours < 0) {
      newErrors.minHours = 'Minimum hours cannot be negative';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    // Simulate API call to save new employee
    setTimeout(() => {
      // Generate new ID (in a real app, this would come from the backend)
      const newId = Math.max(...mockEmployees.map(e => Number(e.id))) + 1;
      
      const completeEmployee: Employee = {
        id: newId,
        name: newEmployee.name!,
        roles: newEmployee.roles as number[],
        payrate: newEmployee.payrate!,
        minHours: newEmployee.minHours!,
        profilePicture: newEmployee.profilePicture || '',
      };
      
      // In a real app, you would send this to an API
      console.log('New employee to be saved:', completeEmployee);
      
      setSubmitSuccess(true);
      setIsSubmitting(false);
      
      // Redirect after successful submission
      setTimeout(() => {
        navigate('/employees');
      }, 1500);
    }, 1000);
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
          <TextField
            fullWidth
            label="Full Name"
            name="name"
            value={newEmployee.name}
            onChange={handleInputChange}
            required
            error={!!errors.name}
            helperText={errors.name}
            disabled={isSubmitting}
          />
          
          <FormControl fullWidth error={!!errors.roles} required>
            <InputLabel id="roles-label">Roles</InputLabel>
            <Select
              labelId="roles-label"
              multiple
              name="roles"
              value={newEmployee.roles || []}
              onChange={handleRoleChange}
              disabled={isSubmitting}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {(selected as number[]).map((roleId) => (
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