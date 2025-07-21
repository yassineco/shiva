import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useUserRole } from '../../hooks/useGetKpiByRole';
import { KpiContext } from '../../types/hierarchy';

const roleToRoute: Record<KpiContext['role'], string> = {
  CEO: "/ceo/graphs",
  Director: "/director/overview", 
  Activity: "/activity/dashboard",
  ROP: "/rop/control",
  Supervisor: "/supervisor/pilotage"
};

export function AutoRouter() {
  const userRole = useUserRole();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    // Ne rediriger que si on est sur la racine ou une route non-spécifique
    if (location === '/' || location === '/dashboard') {
      const targetRoute = roleToRoute[userRole];
      if (targetRoute && location !== targetRoute) {
        setLocation(targetRoute);
      }
    }
  }, [userRole, location, setLocation]);

  return null;
}

interface RoleGuardProps {
  allowedRoles: KpiContext['role'][];
  children: React.ReactNode;
  fallbackRoute?: string;
}

export function RoleGuard({ allowedRoles, children, fallbackRoute }: RoleGuardProps) {
  const userRole = useUserRole();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!allowedRoles.includes(userRole)) {
      const defaultRoute = fallbackRoute || roleToRoute[userRole];
      setLocation(defaultRoute);
    }
  }, [userRole, allowedRoles, fallbackRoute, setLocation]);

  if (!allowedRoles.includes(userRole)) {
    return null;
  }

  return <>{children}</>;
}