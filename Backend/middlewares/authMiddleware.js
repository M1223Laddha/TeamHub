import jwt from "jsonwebtoken";

// iska kaam hai kee => token lena , verify karna and req.user mai payload ko attach karvana
export const authMiddlware = async (req, res, next) => {
  try {
    // take the token first

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(400).json({ message: "Token not provided" });
    }

    // verify the token =>> is this token was created by me or not

    const decode = jwt.verify(token, process.env.JWT_SECRET);

    // attach the payload that we are getting from the decode to req.user

    req.user = decode;

    // call the next()

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid Token" });
  }
};
