import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

export const sign = payload => jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
export const verify = token => jwt.verify(token, JWT_SECRET);
