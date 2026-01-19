// pahile baat ke ye authMiddleware ke baad chalega , so iske pass req.user aagaya hoga

export const adminMiddleware = (req, res, next) => {
  const role = req.user.role;

  if (role.toLowerCase() != "admin") {
    return res.status(400).json({ message: "Admin access only" });
  }

  // if the role is admin then call the next() function

  next();
};
