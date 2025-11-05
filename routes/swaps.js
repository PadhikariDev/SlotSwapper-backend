import express from 'express';
import mongoose from 'mongoose';
import auth from '../middleware/auth.js';
import Event from '../models/Event.js';
import SwapRequest from '../models/SwapRequest.js';

const router = express.Router();

router.get('/swappable-slots', auth, async (req, res) => {
    const slots = await Event.find({ status: 'SWAPPABLE', owner: { $ne: req.user._id } }).populate('owner', 'name email');
    res.json(slots);
});

router.post('/swap-request', auth, async (req, res) => {
    const { mySlotId, theirSlotId } = req.body;
    if (!mySlotId || !theirSlotId) return res.status(400).json({ error: 'Missing ids' });

    const mySlot = await Event.findById(mySlotId);
    const theirSlot = await Event.findById(theirSlotId);
    if (!mySlot || !theirSlot) return res.status(404).json({ error: 'Slot not found' });
    if (!mySlot.owner.equals(req.user._id)) return res.status(403).json({ error: 'You must own mySlot' });
    if (mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') {
        return res.status(400).json({ error: 'One or both not SWAPPABLE' });
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const [swap] = await SwapRequest.create([{
            requester: req.user._id,
            responder: theirSlot.owner,
            mySlot: mySlot._id,
            theirSlot: theirSlot._id,
            status: 'PENDING'
        }], { session });

        await Event.updateOne({ _id: mySlot._id }, { $set: { status: 'SWAP_PENDING' } }, { session });
        await Event.updateOne({ _id: theirSlot._id }, { $set: { status: 'SWAP_PENDING' } }, { session });

        await session.commitTransaction();
        session.endSession();

        res.json({ swapRequest: swap });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error(err);
        res.status(500).json({ error: 'Could not create swap request' });
    }
});

router.post('/swap-response/:requestId', auth, async (req, res) => {
    const { requestId } = req.params;
    const { accept } = req.body;

    const swap = await SwapRequest.findById(requestId);
    if (!swap) return res.status(404).json({ error: 'Not found' });
    if (!swap.responder.equals(req.user._id)) return res.status(403).json({ error: 'Not allowed' });
    if (swap.status !== 'PENDING') return res.status(400).json({ error: 'Already handled' });

    const mySlot = await Event.findById(swap.mySlot);
    const theirSlot = await Event.findById(swap.theirSlot);
    if (!mySlot || !theirSlot) return res.status(404).json({ error: 'Slot missing' });
    if (mySlot.status !== 'SWAP_PENDING' || theirSlot.status !== 'SWAP_PENDING') {
        return res.status(400).json({ error: 'Slots not in SWAP_PENDING state' });
    }

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!accept) {
            swap.status = 'REJECTED';
            await swap.save({ session });
            // Reset slots to SWAPPABLE
            await Event.updateOne({ _id: mySlot._id }, { $set: { status: 'SWAPPABLE' } }, { session });
            await Event.updateOne({ _id: theirSlot._id }, { $set: { status: 'SWAPPABLE' } }, { session });

            await session.commitTransaction();
            session.endSession();
            return res.json({ success: true, swap });
        }

        // Swap only startTime and endTime
        const tempStart = mySlot.startTime;
        const tempEnd = mySlot.endTime;

        mySlot.startTime = theirSlot.startTime;
        mySlot.endTime = theirSlot.endTime;

        theirSlot.startTime = tempStart;
        theirSlot.endTime = tempEnd;

        mySlot.status = 'BUSY';
        theirSlot.status = 'BUSY';

        await mySlot.save({ session });
        await theirSlot.save({ session });

        swap.status = 'ACCEPTED';
        await swap.save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.json({ success: true, swap });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error(err);
        return res.status(500).json({ error: 'Error processing response' });
    }
});

router.get('/requests', auth, async (req, res) => {
    const incoming = await SwapRequest.find({ responder: req.user._id }).populate('mySlot theirSlot requester responder');
    const outgoing = await SwapRequest.find({ requester: req.user._id }).populate('mySlot theirSlot requester responder');
    res.json({ incoming, outgoing });
});

export default router;
