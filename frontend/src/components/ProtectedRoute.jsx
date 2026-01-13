import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const ProtectedRoute = ({ allowedRole }) => {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session) {
                checkUserRole(session.user.id);
            } else {
                setLoading(false);
            }
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            if (session) {
                checkUserRole(session.user.id);
            } else {
                setLoading(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const checkUserRole = async (userId) => {
        // Check if user exists in the specific role table
        // This assumes 1:1 mapping and exclusive roles for simplicity

        // We check based on the allowedRole prop to optimize
        let table = '';
        if (allowedRole === 'admin') table = 'admins';
        else if (allowedRole === 'lecturer') table = 'lecturers';
        else if (allowedRole === 'student') table = 'students';

        if (!table) {
            setLoading(false);
            return;
        }

        const { data, error } = await supabase
            .from(table)
            .select('user_id')
            .eq('user_id', userId)
            .single();

        if (data) {
            setUserRole(allowedRole);
        }
        // If not found in the specific table, they might be another role or unassigned.
        // For now, if they are not found, userRole remains null.

        setLoading(false);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && userRole !== allowedRole) {
        // If they are logged in but don't have the right role, redirect to Landing
        // Or maybe we should be more sophisticated (check other roles)
        // For now, access denied.
        return <div className="p-8 text-center text-red-600">Access Denied: You are not authorized as a {allowedRole}.</div>;
    }

    return <Outlet />;
};

export default ProtectedRoute;
