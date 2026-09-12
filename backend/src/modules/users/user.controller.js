import { User } from "#src/modules/users/user.model.js";

export const searchUsers = async (req, res) => {
  try {
    const q = req.query.q?.trim().toLowerCase();

    if (!q) {
      return res.json([]);
    }

    const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const users = await User.find({
      usernameLower: {
        $regex: `^${escapedQuery}`,
      },
    })
      .select("_id username")
      .limit(5);

    return res.json(users);
  } catch (error) {
    console.error("Failed to search users:", error);

    return res.status(500).json({
      message: "Failed to search users",
    });
  }
};
