import { Message } from "#src/modules/messages/messages.model.js";
import { Room } from "#src/modules/rooms/room.model.js";

export const getMessages = async (req, res) => {
  try {
    const roomName = req.params.roomName.toLowerCase().trim();

    const room = await Room.findOne({ name: roomName });

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);

    const beforeCreatedAt = req.query.beforeCreatedAt;
    const beforeId = req.query.beforeId;

    const query = {
      room: room._id,
    };

    if (beforeCreatedAt && beforeId) {
      query.$or = [
        {
          createdAt: {
            $lt: new Date(beforeCreatedAt),
          },
        },
        {
          createdAt: new Date(beforeCreatedAt),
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

    const page = messages.slice(0, limit);

    page.reverse();

    const oldestMessage = page[0];

    res.json({
      messages: page,
      hasMore,
      nextCursor: oldestMessage
        ? {
            createdAt: oldestMessage.createdAt,
            id: oldestMessage._id,
          }
        : null,
    });
  } catch (err) {
    console.error("Failed to fetch messages:", err);

    res.status(500).json({
      message: "Failed to fetch messages",
    });
  }
};
