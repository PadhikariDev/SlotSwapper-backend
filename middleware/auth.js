import { verify } from '../utils/jwt.js';
import User from '../models/User.js';

export default async function auth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
        const token = authHeader.split(' ')[1];
        const decoded = verify(token);
        const user = await User.findById(decoded.id).select('-passwordHash');
        if (!user) return res.status(401).json({ error: 'Invalid token' });
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
