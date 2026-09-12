import bcrypt from "bcrypt";
import { Room } from "#src/modules/rooms/room.model.js";

const ROOM_NAME_REGEX = /^[a-z0-9-_]+$/;

export const getRooms = async (req, res) => {
  const rooms = await Room.find({ isActive: true }).sort({ name: 1 });

  res.json(rooms);
};

export const createRoom = async (req, res) => {
  let { name, topic, isPrivate, password } = req.body;

  if (!name) {
    return res.status(400).json({
      message: "Room name is required",
    });
  }

  name = name.trim().toLowerCase();

  if (!ROOM_NAME_REGEX.test(name)) {
    return res.status(400).json({
      message: "Room name can contain only lowercase letters, numbers, - and _",
    });
  }

  const existingRoom = await Room.findOne({ name });
  if (existingRoom) {
    return res.status(409).json({
      message: "Room already exists",
    });
  }

  let hashedPassword = null;
  if (isPrivate) {
    if (!password) {
      return res.status(400).json({
        message: "Password required for private room",
      });
    }

    if (password.length < 3) {
      return res.status(400).json({
        message: "Password must be at least 3 characters",
      });
    }
    hashedPassword = await bcrypt.hash(password, 10);
  }

  const room = await Room.create({
    name,
    topic,
    isPrivate: Boolean(isPrivate),
    password: hashedPassword,
    ownerId: req.user._id,
  });
  res.status(201).json(room);
};

export const deleteRoom = async (req, res) => {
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

  if (!room.ownerId.equals(req.user._id)) {
    return res.status(403).json({
      message: "Only room owner can delete the room",
    });
  }

  room.isActive = false;
  await room.save();

  res.json({
    message: "Room deleted successfully",
  });
};
