import Team from "../models/teamModel.js";

export const createTeam = async (req, res) => {
  // createTeam ka meaning => ek user team ko create kar sakta hai , usko frontend se name and description milega
  // usko dekhna padega ke ye naam ke team pahile bhi exist karti hai ya nhi
  // team ko create kardo , aur jiss admin ne ye team create kee hai uski id apne ko authMiddleware se milege , means authMiddleware chalega fir adminMiddleware chalega

  try {
    const { name, description } = req.body;

    // description is optional

    // check if name is given or not

    if (!name) {
      res.status(400).json({ message: "Name field is missing" });
    }

    // check if this name already exist or not in the db

    const isTeamNameExists = await Team.findOne({ name });

    if (isTeamNameExists) {
      res.status(400).json({
        message: "Team Name already exists . Try with some other name",
      });
    }

    // create kardo team koo

    const TeamCreate = await Team.create({
      name,
      description,
      createdBy: req.user.id,
      members: [
        {
          user: req.user.id,
          role: "admin",
        },
      ],
    });

    // initially ek member ko add kiya hai jo kee admin hai iss Group ke liye

    // res send kardo

    res.status(201).json({ message: "Team Created Successfully" }, TeamCreate);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Server error" });
  }
};

// ye contoller ek user kitni teams ka part hai woh batayega
// User login hai.
// User bolta hai: “Mere saare teams dikhao jisme main hoon.”
// Kaunsi teams hain jinke members array ke andar
// current user ka id present hai?”

export const getMyTeams = async (req, res) => {
  try {
    // user login rahega woh apne ko uski req.user.id se milege jwt se

    const userId = req.user.id;

    if (!userId) {
      res.status(400).json({ message: "User id not found" });
    }

    // find the userId in the db
    // kiss kiss team mai ye user Id hai
    // ye har ek document mai jaayega and search karega ke members.user mai id hai ya nhi
    const allTeams = await Team.find({
      "members.user": userId,
    });

    res.status(200).json({
      success: true,
      allTeams,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getTeamById = async (req, res) => {
  try {
    // apan ne teamModel define karte time toh id define nhi kiya tha then how => ongodb khud se ek id deta hai har document mai

    const { teamId } = req.params;

    if (!teamId) {
      res.status(400).json({ message: "Team Id is missing" });
    }

    // db mai find karo id ko

    const team = await Team.findById(teamId);
    // iss team woh particular team id ka document aagaya hoga

    if (!team) {
      res.status(400).json({ message: "Team not found" });
    }

    // check karo iss team mai ye user present hai ya nhi

    const isMember = team.members.some(
      (m) => m.user.toString() === req.user.id,
    );

    // team mai members karke ek array hai isliye apan ne .some lagaya hai
    // ex.
    //     team.members = [
    //   { user: "u1", role: "admin" },
    //   { user: "u2", role: "member" }
    // ];

    //     Hume kya chahiye?

    // Sirf ek YES / NO

    // mil gaya → ✅ allow

    // nahi mila → ❌ deny

    // 👉 Hume list nahi chahiye
    // 👉 Hume count nahi chahiye
    // 👉 Hume sirf boolean chahiye

    //     .some() kya karta hai?

    // Array ko iterate karta hai

    // jaise hi condition true hoti hai → ruk jaata hai

    // return karta hai true / false

    // 🧠 Soch:

    // “Koi ek bhi member match karta hai kya?”

    if (!isMember) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({
      success: true,
      team,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Server error" });
  }
};

// export const addMember = async (req, res) => {
//   try {
//     const { teamId } = req.params;
//     const { userId } = req.body;
//     const currentUserId = req.user.id;  // logged-in user

//     // find the team in which the user wants to get added
//     const team = await Team.findById(teamId);

//     if (!team) {
//       return res.status(404).json({ message: "Team not found" });
//     }

//     // jo bhi logged-in user hai usko find karo uss team mai hai ke nhi
//     const currentUser = team.members.find(
//       (m) => m.user.toString() === currentUserId,
//     );

//     // agar current user admin hai uss team/group ka then only he can add members to the team
//     if (!currentUser || currentUser.role !== "admin") {
//       return res.status(403).json({ message: "Only admins can add members" });
//     }

//     // check if the user already exists in the team
//     const alreadyMember = team.members.some(
//       (m) => m.user.toString() === userId,
//     );

//     if (alreadyMember) {
//       return res.status(400).json({ message: "User already in team" });
//     }

//     team.members.push({ user: userId, role: "member" });
//     await team.save();

//     res.status(200).json({
//       success: true,
//       message: "Member added successfully",
//     });
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const addMember = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { userId } = req.body;
    const currentUserId = req.user.id;

    if (!userId) {
      return res.status(400).json({ message: "User id is required" });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // requester must be admin
    const currentUser = team.members.find(
      (m) => m.user.toString() === currentUserId,
    );

    if (!currentUser || currentUser.role !== "admin") {
      return res.status(403).json({ message: "Only admins can add members" });
    }

    // prevent duplicate
    const alreadyMember = team.members.some(
      (m) => m.user.toString() === userId,
    );

    if (alreadyMember) {
      return res.status(400).json({ message: "User already in team" });
    }

    team.members.push({ user: userId, role: "member" });
    await team.save();

    res.status(201).json({
      success: true,
      message: "Member added successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const leaveTeam = async (req, res) => {
  try {
    // logged-in user kisi team ko lever kare

    const userId = req.user.id; // logged-in user ke id

    if (!userId) {
      return res.status(400).json({ message: "User id is missing" });
    }

    const teamId = req.params.teamId;

    // check karo ye team exists karti hai ya nhi

    const team = await Team.findById(teamId);

    if (!team) {
      return res
        .status(400)
        .json({ success: false, message: "Team doesn't exist" });
    }

    // agar team hai then uss team mai search karo ke ye userId present hai ya nhi

    // const isMemberExists = team.members.some(
    //     (member) => member.user.toString() === userId
    // )

    // // agar woh member admin raha toh => Admin team leave nhi kar sakte jab tak dura admin assign na kare

    // if(!isMemberExists) {
    //     return res.status(400).json({message : "User does not exists"});
    // }

    // // remove kardo userId wale user ko

    // team.members = team.members.filter(
    //     member => member.user.toString() !== userId  // wahi members rakho jaha pai ye wali id nhi hai
    // );

    // await team.save();

    // return res.status(200).json({
    //     success : true,
    //     message : "You have left the team successfully"
    // });

    // User is part of team

    // team hai toh usme multiple users rahhenge , so jiss user ke id apne userId ke sath match karegi uska matalb ke woh apna user hai jisko team leave karni hai
    const memberIndex = team.members.findIndex(
      (member) => member.user.toString() === userId,
    );

    if (memberIndex === -1) {
      return res.status(400).json({
        success: false,
        message: "You are not a member of this team",
      });
    }

    // check if the user is admin or not
    // members khud mai ek array hai , and apan ne uss userid ka index nikal liya hai
    // members is like a array of multiple objects where each index has one object and one object has userId and its role [{},{},{},{} ... {}]
    // lets say apna user 3rd idx mai hai so apan ne team.members[3] => isse apne ko {} ek object mila usme see apan role ke property ko change karrahe hai
    const isAdmin = team.members[memberIndex].role === "admin";

    if (isAdmin) {
      return res.status(403).json({
        success: false,
        message:
          "Admin cannot leave the team , Assign another admin before leaving .",
      });
    }

    // rremove the user

    team.members.splice(memberIndex, 1);

    await team.save();

    return res.status(200).json({
      success: true,
      message: "You have left the team successfully",
    });
  } catch (error) {
    console.error("Leave team error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const updateTeamInfo = async (req, res) => {
  try {
    // teamAdminMiddleware already verified admin

    const { teamName, description } = req.body;
    const { teamId } = req.params;

    if (!teamName || !description) {
      return res.status(400).json({ message: "Fields are missing" });
    }

    const updatedTeam = await Team.findByIdAndUpdate(
      teamId,
      {
        name: teamName,
        description,
      },
      { new: true }, // updated doc return karega
    );

    if (!updatedTeam) {
      return res.status(404).json({ message: "Team not found" });
    }

    res.status(200).json({
      success: true,
      team: updatedTeam,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteTeamInfo = async (req, res) => {
  try {
    const { teamId } = req.params;

    if (!teamId) {
      return res.status(400).json({ message: "Team id is missing" });
    }

    const deletedTeam = await Team.findByIdAndDelete(teamId);

    if (!deletedTeam) {
      return res.status(404).json({ message: "Team not found" });
    }

    res.status(200).json({
      success: true,
      message: "Team deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// export const removeMemberFromTeam = async (req, res) => {
//   try {
//     // apne ko ek user ko reomve karna hai ek team mai se , so apne ko teamId and userId lagegi
//     const { teamId, userId } = req.params;

//     const team = await Team.findById(teamId);

//     if (!team) {
//       return res.status(400).json({ message: "Team not found" });
//     }

//     // see if the userId is same as createdBy that means the admin is been removed from the group

//     if (team.createdBy.toString() === userId) {
//       return res.status(400).json({
//         message: "Admin cannot be removed from the team",
//       });
//     }

//     // now search for the user in that team if i he exists or not

//     const isMember = team.members.some(
//       (member) => member.user.toString() === userId,
//     );

//     if (!isMember) {
//       return res
//         .status(400)
//         .json({ message: "User is not a member of this team" });
//     }

//     // if user exists then remove it

//     team.members = team.members.filter(
//       (member) => member.user.toString() !== userId,
//     );

//     await team.save();

//     res.status(200).json({
//       success: true,
//       message: "Member removed successfully",
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const removeMemberFromTeam = async (req, res) => {
  try {
    const { teamId, userId } = req.params;
    const loggedInUserId = req.user.id;

    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // 🔐 Check: requester must be admin
    const requester = team.members.find(
      (member) => member.user.toString() === loggedInUserId,
    );

    if (!requester || requester.role !== "admin") {
      return res.status(403).json({ message: "Only admin can remove members" });
    }

    // 🚫 Prevent removing admin
    if (team.createdBy.toString() === userId) {
      return res
        .status(400)
        .json({ message: "Admin cannot be removed from the team" });
    }

    // 👤 Check if user is member
    const isMember = team.members.some(
      (member) => member.user.toString() === userId,
    );

    if (!isMember) {
      return res
        .status(400)
        .json({ message: "User is not a member of this team" });
    }

    // ❌ Remove member
    team.members = team.members.filter(
      (member) => member.user.toString() !== userId,
    );

    await team.save();

    res.status(200).json({
      success: true,
      message: "Member removed successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const makeAdmin = async (req, res) => {
  try {
    // to make another admin the current user should be admin so firsly we have to teamAdminMiddleware to this route then this controller function
    // we will require teamId and userId to change the admin or make another admin within the same team

    const { teamId, userId } = req.params;

    // find the team
    const team = await Team.findById(teamId);

    if (!team) {
      return res.status(400).json({ message: "Team not found" });
    }

    // check if the user is present in this team or not

    // team creator ka role change nhi hoga

    if (team.createdBy.toString() === userId) {
      return res
        .status(400)
        .json({ message: "Cannot change role of team creator" });
    }

    const isExitsInTeam = team.members.find(
      (m) => m.user.toString() === userId,
    );

    if (!member) {
      return res
        .status(400)
        .json({ message: "User is not a member in this team" });
    }

    if (member.role == "admin") {
      return res.status(400).json({ message: "User is already admin" });
    }

    // update the role to admin

    member.role = "admin";
    await team.save();

    res.status(200).json({
      success: true,
      message: "User promoted to admin successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find().populate("createdBy", "firstName email");
    res.status(200).json({
      success: true,
      total: teams.length,
      teams,
    });
  } catch (error) {
    console.error("Fetch all teams error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
