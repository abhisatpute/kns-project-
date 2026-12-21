const { Server } = require('socket.io');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join role-based rooms
    socket.on('join:room', (room) => {
      socket.join(room);
      console.log(`  → Joined room: ${room}`);
    });

    // Admin joins admin room
    socket.on('join:admin', () => socket.join('admin'));

    // Retailer joins their own room
    socket.on('join:retailer', (retailerId) => socket.join(`retailer:${retailerId}`));

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

// Helper emitters
const emitOrderUpdate = (order) => {
  const io = getIO();
  io.to('admin').emit('order:updated', order);
  if (order.retailerId) io.to(`retailer:${order.retailerId}`).emit('order:updated', order);
};

const emitLowStock = (product) => {
  getIO().to('admin').emit('stock:low', product);
};

const emitNewOrder = (order) => {
  getIO().to('admin').emit('order:new', order);
};

module.exports = { initSocket, getIO, emitOrderUpdate, emitLowStock, emitNewOrder };
