import express from "express";
import { authMiddlware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";

import {
  createTeam,
  getMyTeams,
  getTeamById,
  addMember,
  leaveTeam,
  getAllTeams,
} from "../controllers/teamController.js";
import { teamAdminMiddleware } from "../middlewares/teamAdminMiddleware.js";
import { updateTeamInfo } from "../controllers/teamController.js";
import { deleteTeamInfo } from "../controllers/teamController.js";
import { removeMemberFromTeam } from "../controllers/teamController.js";

const teamRouter = express.Router();

// Create team (admin)
teamRouter.post("/create-Team", authMiddlware, createTeam);

// Get logged-in user's teams ,
teamRouter.get("/my", authMiddlware, getMyTeams);

// Get team by id
teamRouter.get("/:teamId", authMiddlware, getTeamById);

// Add member (admin)
teamRouter.post(
  "/:teamId/add-member",
  authMiddlware,
  teamAdminMiddleware,
  addMember,
);

// Leave team
teamRouter.post("/:teamId/leave", authMiddlware, leaveTeam);

teamRouter.put(
  "/teams/:teamId",
  authMiddlware,
  teamAdminMiddleware,
  updateTeamInfo,
);

teamRouter.delete(
  "/teams/:teamId",
  authMiddlware,
  teamAdminMiddleware,
  deleteTeamInfo,
);

// teamRouter.delete(
//   "/teams/:teamId/members/:userId",
//   authMiddlware,
//   teamAdminMiddleware,
//   removeMemberFromTeam,
// );

// remove a memeber from a team
teamRouter.delete(
  "/:teamId/members/:userId",
  authMiddlware,
  teamAdminMiddleware,
  removeMemberFromTeam,
);

// get all the teams exits in our db this can only be done by the gloabl application admin
teamRouter.get("/getAllTeams", authMiddlware, adminMiddleware, getAllTeams);

export default teamRouter;
