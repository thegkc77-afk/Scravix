import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { emitToConversation, emitToUser } from '../sockets/socketManager.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const createConversationSchema = z.object({
  participantUserId: z.string().min(1),
  scrapRequestId: z.string().optional(),
  orderId: z.string().optional(),
});

const sendMessageSchema = z.object({
  conversationId: z.string().min(1),
  text: z.string().trim().max(2000).optional().default(''),
  attachmentUrl: z.string().optional().default(''),
});

export const conversationRouter = Router();
conversationRouter.use(authenticate);

conversationRouter.post(
  '/',
  validate(createConversationSchema),
  asyncHandler(async (req, res) => {
    const participants = [req.user._id.toString(), req.body.participantUserId].sort();
    let conversation = await Conversation.findOne({
      participants: { $all: participants, $size: 2 },
      ...(req.body.orderId ? { orderId: req.body.orderId } : {}),
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants,
        scrapRequestId: req.body.scrapRequestId || null,
        orderId: req.body.orderId || null,
      });
    }

    return sendResponse(res, 201, 'Conversation ready', { conversation });
  })
);

conversationRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name role avatarUrl')
      .sort({ lastMessageAt: -1 });
    return sendResponse(res, 200, 'Conversations fetched', { conversations });
  })
);

conversationRouter.post(
  '/:id/report',
  asyncHandler(async (req, res) => {
    const convo = await Conversation.findById(req.params.id);
    if (!convo || !convo.participants.some((p) => p.equals(req.user._id))) {
      throw new ApiError(404, 'Conversation not found');
    }
    convo.reportedBy.push({ userId: req.user._id, reason: req.body.reason || 'Abuse report' });
    await convo.save();
    return sendResponse(res, 200, 'Conversation reported', {});
  })
);

conversationRouter.post(
  '/:id/block',
  asyncHandler(async (req, res) => {
    const convo = await Conversation.findById(req.params.id);
    if (!convo || !convo.participants.some((p) => p.equals(req.user._id))) {
      throw new ApiError(404, 'Conversation not found');
    }
    if (!convo.blockedBy.some((id) => id.equals(req.user._id))) {
      convo.blockedBy.push(req.user._id);
      await convo.save();
    }
    return sendResponse(res, 200, 'Conversation blocked', {});
  })
);

export const messageRouter = Router();
messageRouter.use(authenticate);

messageRouter.get(
  '/:conversationId',
  asyncHandler(async (req, res) => {
    const convo = await Conversation.findById(req.params.conversationId);
    if (!convo || !convo.participants.some((p) => p.equals(req.user._id))) {
      throw new ApiError(403, 'Not authorized to view this conversation');
    }
    const messages = await Message.find({ conversationId: convo._id }).sort({ createdAt: 1 });
    return sendResponse(res, 200, 'Messages fetched', { messages });
  })
);

messageRouter.post(
  '/',
  validate(sendMessageSchema),
  asyncHandler(async (req, res) => {
    if (!req.body.text && !req.body.attachmentUrl) {
      throw new ApiError(400, 'Message text or attachment is required');
    }
    const convo = await Conversation.findById(req.body.conversationId);
    if (!convo || !convo.participants.some((p) => p.equals(req.user._id))) {
      throw new ApiError(403, 'Not authorized to send messages in this conversation');
    }
    if (convo.blockedBy.length > 0) {
      throw new ApiError(403, 'This conversation has been blocked');
    }

    const message = await Message.create({
      conversationId: convo._id,
      senderId: req.user._id,
      text: req.body.text,
      attachmentUrl: req.body.attachmentUrl,
      readBy: [req.user._id],
    });

    convo.lastMessageText = req.body.text || '[Attachment]';
    convo.lastMessageAt = new Date();
    await convo.save();

    emitToConversation(convo._id.toString(), 'new_message', { message });
    for (const p of convo.participants) {
      if (!p.equals(req.user._id)) {
        emitToUser(p.toString(), 'new_message', { message });
      }
    }

    return sendResponse(res, 201, 'Message sent', { message });
  })
);

messageRouter.patch(
  '/:conversationId/read',
  asyncHandler(async (req, res) => {
    const convo = await Conversation.findById(req.params.conversationId);
    if (!convo || !convo.participants.some((p) => p.equals(req.user._id))) {
      throw new ApiError(403, 'Forbidden');
    }
    await Message.updateMany(
      { conversationId: convo._id, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );
    return sendResponse(res, 200, 'Messages marked as read', {});
  })
);
