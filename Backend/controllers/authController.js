import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";

export const register = async (req, res) => {
  try {
    const { firstName, email, password } = req.body;

    // first see if all the details are given or not

    if (!firstName || !email || !password) {
      return res.status(400).json({ message: "Fields are missing" });
    }

    // check if the email is in the correct format or not

    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .json({ message: "Email is not in correct format" });
    }

    // check if the password is strong or not

    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({ message: "Password is too weak" });
    }

    // check if the user already exists or not with this email

    const isExists = await User.findOne({ email });

    if (isExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // hash the password

    const hashedPassword = await bcrypt.hash(password, 10);

    // create the user

    const userCreate = await User.create({
      firstName,
      email,
      password: hashedPassword,
    });

    // create a token for the user

    const token = jwt.sign(
      { id: userCreate._id, email: userCreate.email, role: userCreate.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    // give the token to the user

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // true when HTTPS
      sameSite: "strict",
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // check if all the fields are present or not

    if (!email || !password) {
      return res.status(400).json({ message: "Fields are missing" });
    }

    // check if the email is in the correct format or not

    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .json({ message: "Email is not in correct formar" });
    }

    // find the user in db using its email

    const isUserExists = await User.findOne({ email });

    if (!isUserExists) {
      return res.status(400).json({ message: "Invalid credientials" });
    }

    // if user exists then check its password

    const passwordMatch = await bcrypt.compare(password, isUserExists.password);

    if (!passwordMatch) {
      return res.status(400).json({ message: "Invalid credientials" });
    }

    // if all ok then create a token for the user and give him

    const token = jwt.sign(
      {
        id: isUserExists._id,
        email: isUserExists.email,
        role: isUserExists.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "User logged in successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const fetchProfile = async (req, res) => {
  // profile le raha hai user matalb ke login hoo chuka hai so we can take the id from req.user._id se

  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(400).json({ message: "Id not present" });
    }

    // find karo iss user ko , iss id ke help se dfb mai

    const isUserExists = await User.findById(userId).select("-password");

    if (!isUserExists) {
      res.status(400).json({ message: "User not found" });
    }

    res.status(200).json(isUserExists);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
