import { Server } from 'socket.io';

let io;

export const init = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: "*", // Allow all for development
            methods: ["GET", "POST", "PUT"]
        }
    });

    io.on('connection', (socket) => {
        console.log(`📡 New Client Connected: ${socket.id}`);

        // Users join a private room based on their ID for targeted updates
        socket.on('join', (userId) => {
            if (userId) {
                socket.join(userId);
                console.log(`👤 User ${userId} joined their private room`);
            }
        });

        socket.on('disconnect', () => {
            console.log(`🔌 Client Disconnected: ${socket.id}`);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};

export const emitToUser = (userId, event, data) => {
    if (io) {
        io.to(userId).emit(event, data);
    }
};
