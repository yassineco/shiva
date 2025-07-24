import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertWithDetails } from "../../types";
import { useWebSocket } from "../../hooks/use-websocket";

export function AlertPanel() {
  const [alertCount, setAlertCount] = useState(0);
  const { data: alerts = [], refetch } = useQuery<AlertWithDetails[]>({
    queryKey: ["/api/alerts/triggered"],
  });

  const { on } = useWebSocket();

  useEffect(() => {
    const unsubscribeCount = on('alertCount', (count: number) => {
      setAlertCount(count);
    });

    const unsubscribeNewAlerts = on('newAlerts', () => {
      refetch();
    });

    return () => {
      unsubscribeCount();
      unsubscribeNewAlerts();
    };
  }, [on, refetch]);

  useEffect(() => {
    setAlertCount(alerts.length);
  }, [alerts]);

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
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          title: 'text-red-900',
          subtitle: 'text-red-700',
          detail: 'text-red-600',
          time: 'text-red-500',
          button: 'text-red-600 hover:text-red-800',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          title: 'text-yellow-900',
          subtitle: 'text-yellow-700',
          detail: 'text-yellow-600',
          time: 'text-yellow-500',
          button: 'text-yellow-600 hover:text-yellow-800',
        };
      default:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          title: 'text-blue-900',
          subtitle: 'text-blue-700',
          detail: 'text-blue-600',
          time: 'text-blue-500',
          button: 'text-blue-600 hover:text-blue-800',
        };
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

  return (
    <aside className="hidden lg:block w-80 bg-white shadow-lg border-l border-gray-200 fixed right-0 h-full overflow-y-auto">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Live Alerts</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-error rounded-full animate-pulse"></div>
            <span className="text-sm text-error font-medium">{alertCount} Active</span>
          </div>
        </div>
      </div>
      
      <div className="p-4 space-y-4">
        {alerts.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-check-circle text-gray-400 text-2xl"></i>
            </div>
            <p className="text-gray-600 font-medium">No active alerts</p>
            <p className="text-sm text-gray-400 mt-1">All systems are operating normally</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const colors = getAlertColors(alert.alertLevel);
            return (
              <div key={alert.id} className={`${colors.bg} ${colors.border} border rounded-lg p-4`}>
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 ${colors.iconBg} rounded-lg flex items-center justify-center`}>
                    <i className={`${getAlertIcon(alert.alertLevel)} ${colors.iconColor} text-sm`}></i>
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-sm font-semibold ${colors.title}`}>
                      {alert.alertRule.name}
                    </h4>
                    <p className={`text-xs ${colors.subtitle} mt-1`}>
                      {alert.site?.name || 'All Sites'} - {alert.program?.name || 'All Programs'}
                    </p>
                    <p className={`text-xs ${colors.detail} mt-2`}>
                      {alert.message}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <span className={`text-xs ${colors.time}`}>
                        {formatTimeAgo(alert.createdAt!)}
                      </span>
                      <button className={`text-xs ${colors.button} font-medium`}>
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Alert Actions */}
      <div className="p-4 border-t border-gray-200">
        <button className="w-full bg-primary text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-primary/90 mb-2">
          <i className="fas fa-cog mr-2"></i>
          Configure Alerts
        </button>
        <button className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-50">
          View All Alerts
        </button>
      </div>
    </aside>
  );
}
