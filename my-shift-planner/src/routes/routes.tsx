import React from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import HomePage from '../pages/homePage';
import RotaPlanner from '../pages/rotaPlanner';
import NotFoundPage from '../pages/notFoundPage';
import DashboardLayout from '../components/layout/DashboardLayout';
import EmployeesPage from '../pages/employeesPage';
import EmployeeProfilePage from '../pages/employeeProfilePage';
import AddEmployeePage from '../pages/addEmployeePage';
import SettingsPage from '../pages/settingsPage';
import UnavailabilityPage from '../pages/unavailabilityPage';
import HolidayPage from '../pages/holidayPage';
import ShiftSwapPage from '../pages/shiftSwapPage';
import RestaurantsPage from '../pages/restaurantsPage';
import ForecastPage from '../pages/forecastPage';
import LoginPage from '../pages/loginPage';
import SetupPage from '../pages/setupPage';
import ProtectedRoute from '../components/auth/ProtectedRoute';

const DashboardLayoutWrapper = () => (
    <ProtectedRoute>
        <DashboardLayout>
            <Outlet />
        </DashboardLayout>
    </ProtectedRoute>
);

const router = createBrowserRouter([
    {
        path: '/login',
        element: <LoginPage />,
    },
    {
        path: '/setup',
        element: <SetupPage />,
    },
    {
        path: '/',
        element: <DashboardLayoutWrapper />,
        children: [
            { path: '',             element: <HomePage /> },
            { path: 'rotaPlanner',  element: <RotaPlanner /> },
            { path: 'employees',    element: <EmployeesPage /> },
            { path: 'employees/new', element: <AddEmployeePage /> },
            { path: 'employees/:employeeId', element: <EmployeeProfilePage /> },
            { path: 'unavailability', element: <UnavailabilityPage /> },
            { path: 'holidays',       element: <HolidayPage /> },
            { path: 'shift-swaps',    element: <ShiftSwapPage /> },
            {
                path: 'forecast',
                element: (
                    <ProtectedRoute requiredRole="manager">
                        <ForecastPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'restaurants',
                element: (
                    <ProtectedRoute requiredRole="superadmin">
                        <RestaurantsPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'settings',
                element: (
                    <ProtectedRoute requiredRole="manager">
                        <SettingsPage />
                    </ProtectedRoute>
                ),
            },
        ],
    },
    { path: '*', element: <NotFoundPage /> },
]);

export default router;
