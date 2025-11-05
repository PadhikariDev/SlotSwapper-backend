import express from 'express';
import auth from '../middleware/auth.js';
import Event from '../models/Event.js';

const router = express.Router();

router.post('/', auth, async (req, res) => {
    const { title, startTime, endTime } = req.body;
    const ev = await Event.create({ title, startTime: new Date(startTime), endTime: new Date(endTime), owner: req.user._id });
    res.json(ev);
});

router.get('/me', auth, async (req, res) => {
    const evs = await Event.find({ owner: req.user._id }).sort({ startTime: 1 });
    res.json(evs);
});

router.put('/:id', auth, async (req, res) => {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ error: 'Not found' });
    if (!ev.owner.equals(req.user._id)) return res.status(403).json({ error: 'Not allowed' });
    const allowed = ['title', 'startTime', 'endTime', 'status'];
    allowed.forEach(k => { if (req.body[k] !== undefined) ev[k] = req.body[k]; });
    await ev.save();
    res.json(ev);
});

router.delete('/:id', auth, async (req, res) => {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ error: 'Not found' });
    if (!ev.owner.equals(req.user._id)) return res.status(403).json({ error: 'Not allowed' });
    await ev.remove();
    res.json({ success: true });
});

export default router;
