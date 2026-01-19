import Team from "../models/teamModel.js";

export const teamAdminMiddleware = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { teamId } = req.params;

    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // dekho ye user uss team ka part hai ya nhi , and if yes then also see if it is admin or not
    const isAdmin = team.members.some(
      (m) => m.user.toString() === userId && m.role === "admin",
    );

    if (!isAdmin) {
      return res.status(403).json({
        message: "Access denied. Admins only",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
