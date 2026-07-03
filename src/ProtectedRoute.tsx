// src/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import type { JSX } from 'react';

interface ProtectedRouteProps {
    children: JSX.Element;
    requiredRole: 'USER' | 'ADMIN';
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    // 1. No token at all → send to login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // 2. Token exists but role doesn't match → redirect to their correct page
    if (role !== requiredRole) {
        if (role === 'ADMIN') return <Navigate to="/admin" replace />;
        if (role === 'USER') return <Navigate to="/feedback" replace />;
        return <Navigate to="/login" replace />;
    }

    // 3. Token + correct role → render the page
    return children;
}
