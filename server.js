import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { PORT, MONGO_URI } from './config.js';

import authRouter from './routes/auth.js';
import eventsRouter from './routes/events.js';
import swapsRouter from './routes/swaps.js';

const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);
app.use('/api/swaps', swapsRouter);

app.get('/', (req, res) => res.send('SlotSwapper API running'));

async function start() {
    try {
        await mongoose.connect(MONGO_URI);
        app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
    } catch (err) {
        console.error('DB connection failed', err);
        process.exit(1);
    }
}
start();
