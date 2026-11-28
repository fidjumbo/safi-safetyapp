import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';
import jwt from 'jsonwebtoken';
import User from './models/User.js';

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL?.split(',') || [], credentials: true }
});
app.set('io', io);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('role status');
    if (!user || user.status !== 'APPROVED' || !['ADMIN', 'SAFETY_PERSONNEL'].includes(user.role)) {
      return next(new Error('Not authorized for safety live updates'));
    }
    socket.user = user;
    next();
  } catch {
    next(new Error('Invalid session'));
  }
});
io.on('connection', (socket) => {
  socket.join('safety-personnel');
});

await connectDB();
server.listen(PORT, () => console.log(`SAFI API listening on ${PORT}`));

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});
