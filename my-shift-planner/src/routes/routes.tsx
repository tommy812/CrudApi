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

// Layout wrapper component
const DashboardLayoutWrapper = () => {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <DashboardLayoutWrapper />,
    children: [
      {
        path: "",
        element: <HomePage />,
      },
      {
        path: "rotaPlanner",
        element: <RotaPlanner />,
      },
      {
        path: "employees",
        element: <EmployeesPage />,
      },
      {
        path: "employees/new",
        element: <AddEmployeePage />,
      },
      {
        path: "employees/:employeeId",
        element: <EmployeeProfilePage />,
      },
      {
        path: "unavailability",
        element: <UnavailabilityPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default router;