import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertWithDetails } from "../../types";
import { Bell, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function MobileAlertButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { data: alerts = [] } = useQuery<AlertWithDetails[]>({
    queryKey: ["/api/alerts/triggered"],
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
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          title: 'text-red-900',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          title: 'text-yellow-900',
        };
      default:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          title: 'text-blue-900',
        };
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const alertTime = new Date(dateString);
    const diffMs = now.getTime() - alertTime.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 60) {
      return `${diffMins}m ago`;
    }
    if (diffHours < 24) {
      return `${diffHours}h ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <>
      {/* Mobile Alert Button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="lg:hidden fixed top-4 right-4 z-50 p-3 bg-white rounded-full shadow-lg border border-gray-200"
      >
        <div className="relative">
          <Bell className="h-6 w-6 text-gray-600" />
          {alerts.length > 0 && (
            <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
              {alerts.length}
            </div>
          )}
        </div>
      </button>

      {/* Mobile Alert Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50"
              onClick={() => setIsModalOpen(false)}
            />
            
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="lg:hidden fixed inset-x-4 top-20 bottom-20 bg-white rounded-xl shadow-xl z-50 overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-semibold text-gray-900">Live Alerts</h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-red-600 font-medium">{alerts.length} Active</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              
              {/* Content */}
              <div className="p-4 overflow-y-auto h-full">
                {alerts.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-check-circle text-gray-400 text-2xl"></i>
                    </div>
                    <p className="text-gray-600 font-medium">No active alerts</p>
                    <p className="text-sm text-gray-400 mt-1">All systems are operating normally</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {alerts.map((alert) => {
                      const colors = getAlertColors(alert.alertLevel);
                      return (
                        <div key={alert.id} className={`${colors.bg} ${colors.border} border rounded-lg p-3`}>
                          <div className="flex items-start space-x-3">
                            <div className={`w-8 h-8 ${colors.iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                              <i className={`${getAlertIcon(alert.alertLevel)} ${colors.iconColor} text-sm`}></i>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className={`text-sm font-semibold ${colors.title}`}>
                                {alert.alertRule.name}
                              </h4>
                              <p className="text-xs text-gray-600 mt-1">
                                {alert.site?.name || 'All Sites'} - {alert.program?.name || 'All Programs'}
                              </p>
                              <p className="text-xs text-gray-700 mt-2 break-words">
                                {alert.message}
                              </p>
                              <p className="text-xs text-gray-500 mt-2">
                                {formatTimeAgo(alert.createdAt!)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              
              {/* Actions */}
              <div className="p-4 border-t border-gray-200 space-y-2">
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700">
                  <i className="fas fa-cog mr-2"></i>
                  Configure Alerts
                </button>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}