import React from 'react';
import { useAuth } from '../context/AuthContext';
import StaffHomePage from './staffHomePage';
import ManagerHomePage from './managerHomePage';
import SuperAdminHomePage from './superAdminHomePage';

const HomePage: React.FC = () => {
    const { isSuperAdmin, canManage } = useAuth();
    if (isSuperAdmin) return <SuperAdminHomePage />;
    if (canManage)    return <ManagerHomePage />;
    return <StaffHomePage />;
};

export default HomePage;
