import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Card, CardContent, TextField, Button,
    Typography, Alert, CircularProgress, Stepper, Step, StepLabel,
} from '@mui/material';
import { Restaurant as RestaurantIcon } from '@mui/icons-material';
import { setup } from '../services/authService';
import { createRestaurant } from '../services/restaurantService';
import { useAuth } from '../context/AuthContext';

const SetupPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [adminForm, setAdminForm] = useState({
        firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    });
    const [restaurantForm, setRestaurantForm] = useState({
        name: '', city: '', postcode: '', line1: '',
    });

    const handleAdminSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (adminForm.password !== adminForm.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setError('');
        setLoading(true);
        try {
            const { token } = await setup({
                firstName: adminForm.firstName,
                lastName: adminForm.lastName,
                email: adminForm.email,
                password: adminForm.password,
            });
            localStorage.setItem('token', token);
            setStep(1);
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Setup failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleRestaurantSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createRestaurant({
                name: restaurantForm.name,
                address: {
                    line1: restaurantForm.line1,
                    city: restaurantForm.city,
                    postcode: restaurantForm.postcode,
                    country: 'UK',
                },
            });
            await login({ email: adminForm.email, password: adminForm.password });
            navigate('/');
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Failed to create restaurant.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', p: 2 }}>
            <Card elevation={4} sx={{ width: '100%', maxWidth: 480 }}>
                <CardContent sx={{ p: 4 }}>
                    <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
                        <RestaurantIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
                        <Typography variant="h5" fontWeight="bold">Initial Setup</Typography>
                        <Typography variant="body2" color="text.secondary">Set up your RotaScheduler account</Typography>
                    </Box>

                    <Stepper activeStep={step} sx={{ mb: 3 }}>
                        <Step><StepLabel>Admin Account</StepLabel></Step>
                        <Step><StepLabel>First Restaurant</StepLabel></Step>
                    </Stepper>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    {step === 0 && (
                        <Box component="form" onSubmit={handleAdminSubmit}>
                            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                <TextField fullWidth label="First Name" value={adminForm.firstName} onChange={e => setAdminForm(p => ({ ...p, firstName: e.target.value }))} required />
                                <TextField fullWidth label="Last Name" value={adminForm.lastName} onChange={e => setAdminForm(p => ({ ...p, lastName: e.target.value }))} required />
                            </Box>
                            <TextField fullWidth label="Email" type="email" value={adminForm.email} onChange={e => setAdminForm(p => ({ ...p, email: e.target.value }))} required sx={{ mb: 2 }} />
                            <TextField fullWidth label="Password" type="password" value={adminForm.password} onChange={e => setAdminForm(p => ({ ...p, password: e.target.value }))} required sx={{ mb: 2 }} />
                            <TextField fullWidth label="Confirm Password" type="password" value={adminForm.confirmPassword} onChange={e => setAdminForm(p => ({ ...p, confirmPassword: e.target.value }))} required sx={{ mb: 3 }} />
                            <Button fullWidth variant="contained" type="submit" size="large" disabled={loading}>
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Admin Account'}
                            </Button>
                        </Box>
                    )}

                    {step === 1 && (
                        <Box component="form" onSubmit={handleRestaurantSubmit}>
                            <TextField fullWidth label="Restaurant Name" value={restaurantForm.name} onChange={e => setRestaurantForm(p => ({ ...p, name: e.target.value }))} required sx={{ mb: 2 }} />
                            <TextField fullWidth label="Address Line 1" value={restaurantForm.line1} onChange={e => setRestaurantForm(p => ({ ...p, line1: e.target.value }))} sx={{ mb: 2 }} />
                            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                                <TextField fullWidth label="City" value={restaurantForm.city} onChange={e => setRestaurantForm(p => ({ ...p, city: e.target.value }))} />
                                <TextField fullWidth label="Postcode" value={restaurantForm.postcode} onChange={e => setRestaurantForm(p => ({ ...p, postcode: e.target.value }))} />
                            </Box>
                            <Button fullWidth variant="contained" type="submit" size="large" disabled={loading}>
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Restaurant & Finish'}
                            </Button>
                        </Box>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

export default SetupPage;
