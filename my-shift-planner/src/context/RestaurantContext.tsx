import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRestaurants } from '../hooks/useRestaurants';
import { ApiRestaurant } from '../services/restaurantService';
import { useAuth } from './AuthContext';

interface RestaurantContextValue {
    restaurants: ApiRestaurant[];
    activeRestaurant: ApiRestaurant | null;
    setActiveRestaurantId: (id: string) => void;
    isLoading: boolean;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export const RestaurantProvider = ({ children }: { children: ReactNode }) => {
    const { isAuthenticated } = useAuth();
    const { data: restaurants = [], isLoading } = useRestaurants();
    const [activeId, setActiveId] = useState<string>('');

    // Auto-select stored or first restaurant
    useEffect(() => {
        if (restaurants.length === 0) return;
        const stored = localStorage.getItem('activeRestaurantId');
        if (stored && restaurants.some(r => r._id === stored)) {
            setActiveId(stored);
        } else {
            setActiveId(restaurants[0]._id);
        }
    }, [restaurants]);

    const setActiveRestaurantId = (id: string) => {
        setActiveId(id);
        localStorage.setItem('activeRestaurantId', id);
    };

    const activeRestaurant = restaurants.find(r => r._id === activeId) ?? null;

    return (
        <RestaurantContext.Provider value={{ restaurants, activeRestaurant, setActiveRestaurantId, isLoading }}>
            {children}
        </RestaurantContext.Provider>
    );
};

export const useRestaurantContext = (): RestaurantContextValue => {
    const ctx = useContext(RestaurantContext);
    if (!ctx) throw new Error('useRestaurantContext must be used within RestaurantProvider');
    return ctx;
};
