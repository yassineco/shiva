import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "../components/layout/header";
import { AlertPanel } from "../components/layout/alert-panel";
import { AlertWithDetails, Site, Program, AlertRule } from "../types";
import { apiRequest, queryClient } from "../lib/queryClient";

export default function Alerts() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  const { data: alerts = [] } = useQuery<AlertWithDetails[]>({
    queryKey: ["/api/alerts"],
  });

  const { data: sites = [] } = useQuery<Site[]>({
    queryKey: ["/api/sites"],
  });

  const { data: programs = [] } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  const { data: rules = [] } = useQuery<AlertRule[]>({
    queryKey: ["/api/alerts/rules"],
  });

  const acknowledgeMutation = useMutation({
    mutationFn: (alertId: number) => 
      apiRequest("POST", `/api/alerts/${alertId}/acknowledge`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
    },
  });

  const getAlertIcon = (level: string) => {
    switch (level) {
      case 'error':
        return 'fas fa-exclamation-triangle';
      case 'warning':
        return 'fas fa-exclamation';
      default:
        return 'fas fa-info-circle';
    }
  };

  const getAlertColors = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  const activeAlerts = alerts.filter(alert => !alert.isAcknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.isAcknowledged);

  const headerActions = (
    <button 
      onClick={() => setShowCreateForm(true)}
      className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90"
    >
      <i className="fas fa-plus mr-2"></i>
      Create Alert Rule
    </button>
  );

  return (
    <div className="flex">
      <div className="flex-1 lg:mr-80">
        <Header
          title="Alert Management"
          subtitle="Monitor and configure intelligent alerts for KPI thresholds"
          actions={headerActions}
        />
        
        <div className="p-6">
          {/* Alert Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-exclamation-triangle text-red-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-gray-900">{activeAlerts.length}</h3>
                  <p className="text-sm text-gray-600">Active Alerts</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-green-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-gray-900">{acknowledgedAlerts.length}</h3>
                  <p className="text-sm text-gray-600">Acknowledged</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-cog text-blue-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-gray-900">{rules.length}</h3>
                  <p className="text-sm text-gray-600">Alert Rules</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-clock text-purple-600 text-xl"></i>
                </div>
                <div className="ml-4">
                  <h3 className="text-2xl font-bold text-gray-900">10min</h3>
                  <p className="text-sm text-gray-600">Check Interval</p>
                </div>
              </div>
            </div>
          </div>

          {/* Active Alerts Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-error rounded-full animate-pulse"></div>
                <span className="text-sm text-error font-medium">{activeAlerts.length} Active</span>
              </div>
            </div>
            
            {activeAlerts.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-check-circle text-gray-400 text-2xl"></i>
                </div>
                <p className="text-gray-600 font-medium">No active alerts</p>
                <p className="text-sm text-gray-400 mt-1">All systems are operating within normal parameters</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeAlerts.map((alert) => (
                  <div key={alert.id} className={`border rounded-lg p-4 ${getAlertColors(alert.alertLevel)}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                          <i className={`${getAlertIcon(alert.alertLevel)} text-sm`}></i>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold">{alert.alertRule.name}</h4>
                          <p className="text-xs mt-1">
                            {alert.site?.name || 'All Sites'} - {alert.program?.name || 'All Programs'}
                          </p>
                          <p className="text-xs mt-2">{alert.message}</p>
                          <p className="text-xs mt-2 opacity-75">
                            {formatTimeAgo(alert.createdAt!)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => acknowledgeMutation.mutate(alert.id)}
                        disabled={acknowledgeMutation.isPending}
                        className="text-xs font-medium px-3 py-1 bg-white rounded-md hover:bg-gray-50 transition-colors"
                      >
                        {acknowledgeMutation.isPending ? 'Acknowledging...' : 'Acknowledge'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Alert Rules Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Alert Rules</h3>
              <button 
                onClick={() => setShowCreateForm(true)}
                className="text-primary hover:text-primary/80 text-sm font-medium"
              >
                <i className="fas fa-plus mr-2"></i>Add New Rule
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Rule Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">KPI</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Threshold</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Scope</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {rules.map((rule) => {
                    const site = rule.siteId ? sites.find(s => s.id === rule.siteId) : null;
                    const program = rule.programId ? programs.find(p => p.id === rule.programId) : null;
                    
                    return (
                      <tr key={rule.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{rule.name}</td>
                        <td className="py-3 px-4 text-gray-600 uppercase">{rule.kpiType}</td>
                        <td className="py-3 px-4 text-gray-600">
                          {rule.thresholdType} {rule.thresholdValue}
                        </td>
                        <td className="py-3 px-4 text-gray-600">
                          {site?.name || 'All Sites'} - {program?.name || 'All Programs'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            rule.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {rule.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      
      <AlertPanel />
    </div>
  );
}
