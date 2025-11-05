import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { sign } from '../utils/jwt.js';

const router = express.Router();

router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ error: 'Email exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    const token = sign({ id: user._id });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await user.verifyPassword(password);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    const token = sign({ id: user._id });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
});

export default router;
