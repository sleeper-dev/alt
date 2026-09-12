import mongoose from "mongoose";
import { Message } from "#src/modules/messages/messages.model.js";
import { Room } from "#src/modules/rooms/room.model.js";

export const getMessages = async (req, res) => {
  try {
    const roomName = req.params.roomName.toLowerCase().trim();

    const room = await Room.findOne({
      name: roomName,
      isActive: true,
    });

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    const limit = Math.max(
      1,
      Math.min(parseInt(req.query.limit, 10) || 50, 100),
    );

    const { beforeCreatedAt, beforeId } = req.query;

    const query = {
      room: room._id,
    };

    if (beforeCreatedAt || beforeId) {
      if (!beforeCreatedAt || !beforeId) {
        return res.status(400).json({
          message: "Invalid cursor",
        });
      }

      const beforeDate = new Date(beforeCreatedAt);

      if (
        Number.isNaN(beforeDate.getTime()) ||
        !mongoose.isValidObjectId(beforeId)
      ) {
        return res.status(400).json({
          message: "Invalid cursor",
        });
      }

      query.$or = [
        {
          createdAt: {
            $lt: beforeDate,
          },
        },
        {
          createdAt: beforeDate,
          _id: {
            $lt: beforeId,
          },
        },
      ];
    }

    const messages = await Message.find(query)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .limit(limit + 1)
      .populate("sender", "username")
      .populate("mentions", "username");

    const hasMore = messages.length > limit;
    const page = messages.slice(0, limit).reverse();

    const oldestMessage = page[0];

    return res.json({
      messages: page,
      hasMore,
      nextCursor: oldestMessage
        ? {
            createdAt: oldestMessage.createdAt,
            id: oldestMessage._id,
          }
        : null,
    });
  } catch (error) {
    console.error("Failed to fetch messages:", error);

    return res.status(500).json({
      message: "Failed to fetch messages",
    });
  }
};
