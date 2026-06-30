import React from 'react';
import { Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../../context/AuthContext';

interface Props {
    children: React.ReactNode;
    requiredRole?: 'manager' | 'superadmin';
}

const ProtectedRoute: React.FC<Props> = ({ children, requiredRole }) => {
    const { isAuthenticated, isLoading, user } = useAuth();

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
                <CircularProgress />
            </Box>
        );
    }

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    if (requiredRole) {
        const roleOrder = { staff: 0, manager: 1, superadmin: 2 };
        if ((roleOrder[user!.authRole] ?? 0) < roleOrder[requiredRole]) {
            return <Navigate to="/" replace />;
        }
    }

    return <>{children}</>;
};

export default ProtectedRoute;
