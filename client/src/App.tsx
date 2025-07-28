import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect, lazy, Suspense } from "react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import SiteDetails from "@/pages/site-details";
import Alerts from "@/pages/alerts";
import Analytics from "@/pages/analytics";
import DashboardFinance from "@/pages/dashboard-finance";
import DashboardProduction from "@/pages/dashboard-production";
import DashboardHR from "@/pages/dashboard-hr";
import DirectorDashboard from "@/pages/director-dashboard";
import CeoDashboard from "@/pages/ceo/ceo-dashboard";
import DirectorOverviewClean from "@/pages/director/director-overview-clean";
import DirectorOverviewFixed from "@/pages/director/director-overview-fixed";
import ActivityDashboard from "@/pages/activity/activity-dashboard";
import RopDashboard from "@/pages/rop/rop-dashboard";
import SupervisorDashboard from "@/pages/supervisor/supervisor-dashboard";
import { AutoRouter } from "@/components/hierarchy/AutoRouter";

import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { MobileAlertButton } from "@/components/layout/mobile-alert-button";
import { AuthUser } from "./types";

function Router() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => {
        if (res.ok) {
          return res.json();
        }
        throw new Error('Not authenticated');
      })
      .then(userData => {
        setUser(userData);
      })
      .catch(() => {
        // Not authenticated, show login form or redirect
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleLogin = async (username: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        return true;
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AutoRouter />
      <MobileSidebar user={user} onLogout={handleLogout} />
      <MobileAlertButton />
      <main className="flex-1 lg:ml-64">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/sites" component={SiteDetails} />
          <Route path="/alerts" component={Alerts} />
          <Route path="/analytics" component={Analytics} />
          <Route path="/dashboard/finance" component={DashboardFinance} />
          <Route path="/dashboard/production" component={DashboardProduction} />
          <Route path="/dashboard/hr" component={DashboardHR} />
          <Route path="/director" component={DirectorDashboard} />
          <Route path="/ceo/graphs" component={CeoDashboard} />
          <Route path="/director/overview" component={DirectorOverviewClean} />
          <Route path="/director/overview-fixed" component={DirectorOverviewFixed} />
          <Route path="/realistic-demo" component={lazy(() => import('./pages/realistic-demo'))} />
          <Route path="/activity/dashboard" component={ActivityDashboard} />
          <Route path="/rop/control" component={RopDashboard} />
          <Route path="/supervisor/pilotage" component={SupervisorDashboard} />
          <Route path="/kpis/extended" component={lazy(() => import('./pages/kpis/extended-kpis-dashboard'))} />

          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function LoginForm({ onLogin }: { onLogin: (username: string, password: string) => Promise<boolean> }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const success = await onLogin(username, password);
    if (!success) {
      setError('Invalid username or password');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-chart-line text-white text-2xl"></i>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">SHIVA</h2>
          <p className="text-gray-600 mt-2">Single Hub for Insight, Value & Action</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
              required
            />
          </div>
          
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        
        <div className="text-center text-sm text-gray-500">
          <p>Default credentials: admin / admin123</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
