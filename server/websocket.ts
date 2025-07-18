import { Server as SocketIOServer } from 'socket.io';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { IStorage } from './storage';

const JWT_SECRET = process.env.JWT_SECRET || "shiva-secret-key";

export function setupWebSocket(httpServer: Server, storage: IStorage) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*", // Configure this properly for production
      methods: ["GET", "POST"]
    }
  });

  // Authentication middleware for WebSocket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const user = await storage.getUser(decoded.id);
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.username} connected to WebSocket`);

    // Join user to alerts room
    socket.join('alerts');

    // Send current alert count on connection
    storage.getTriggeredAlerts(10).then(alerts => {
      const activeAlerts = alerts.filter(alert => !alert.isAcknowledged);
      socket.emit('alertCount', activeAlerts.length);
    });

    socket.on('requestAlerts', async () => {
      try {
        const alerts = await storage.getTriggeredAlerts(20);
        const activeAlerts = alerts.filter(alert => !alert.isAcknowledged);
        socket.emit('alerts', activeAlerts);
      } catch (error) {
        socket.emit('error', 'Failed to fetch alerts');
      }
    });

    socket.on('requestKpiUpdate', async (filters = {}) => {
      try {
        const metrics = await storage.getKpiMetrics(filters.siteId, filters.programId);
        socket.emit('kpiUpdate', metrics);
      } catch (error) {
        socket.emit('error', 'Failed to fetch KPI update');
      }
    });

    socket.on('acknowledgeAlert', async (alertId: number) => {
      try {
        await storage.acknowledgeAlert(alertId, socket.userId);
        socket.emit('alertAcknowledged', alertId);
        
        // Broadcast updated alert count to all clients
        const alerts = await storage.getTriggeredAlerts(10);
        const activeAlerts = alerts.filter(alert => !alert.isAcknowledged);
        io.to('alerts').emit('alertCount', activeAlerts.length);
      } catch (error) {
        socket.emit('error', 'Failed to acknowledge alert');
      }
    });

    socket.on('disconnect', () => {
      console.log(`User ${socket.username} disconnected from WebSocket`);
    });
  });

  // Function to broadcast new alerts to all connected clients
  const broadcastNewAlerts = async () => {
    try {
      const newAlerts = await storage.checkAlerts();
      
      if (newAlerts.length > 0) {
        // Get alert details
        const alertsWithDetails = await storage.getTriggeredAlerts(newAlerts.length);
        const newAlertsWithDetails = alertsWithDetails.filter(alert => 
          newAlerts.some(newAlert => newAlert.id === alert.id)
        );

        // Broadcast to all clients in alerts room
        io.to('alerts').emit('newAlerts', newAlertsWithDetails);
        
        // Update alert count
        const allAlerts = await storage.getTriggeredAlerts(10);
        const activeAlerts = allAlerts.filter(alert => !alert.isAcknowledged);
        io.to('alerts').emit('alertCount', activeAlerts.length);
      }
    } catch (error) {
      console.error('Failed to broadcast new alerts:', error);
    }
  };

  // Check for new alerts every minute and broadcast
  setInterval(broadcastNewAlerts, 60 * 1000); // 1 minute

  return io;
}

// Extend Socket interface to include user properties
declare module 'socket.io' {
  interface Socket {
    userId: number;
    username: string;
  }
}
