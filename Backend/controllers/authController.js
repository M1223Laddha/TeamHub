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

    res.status(201).json({
      message: "User registered Successfully",
      token,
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

    res.status(200).json({
      message: "User logged in successfully",
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
