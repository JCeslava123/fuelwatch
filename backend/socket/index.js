/**
 * FuelWatch Socket.io handler
 * Manages real-time channels for price updates and station status.
 */

let connectedUsers = 0;

const initSocket = (io) => {
  io.on('connection', (socket) => {
    connectedUsers++;
    console.log(`🔌 Socket connected: ${socket.id} | Total: ${connectedUsers}`);

    // Broadcast updated online count
    io.emit('users:online', connectedUsers);

    // Client can subscribe to a specific station's updates
    socket.on('station:subscribe', (stationId) => {
      socket.join(`station:${stationId}`);
      console.log(`Socket ${socket.id} subscribed to station ${stationId}`);
    });

    socket.on('station:unsubscribe', (stationId) => {
      socket.leave(`station:${stationId}`);
    });

    // Client shares their location for real-time nearby updates
    socket.on('location:update', ({ lat, lng }) => {
      socket.data.location = { lat, lng };
    });

    socket.on('disconnect', () => {
      connectedUsers = Math.max(0, connectedUsers - 1);
      io.emit('users:online', connectedUsers);
      console.log(`🔌 Socket disconnected: ${socket.id} | Total: ${connectedUsers}`);
    });
  });
};

module.exports = { initSocket };
