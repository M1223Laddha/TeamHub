import mongoose from "mongoose";

export const dbConnection = async (req, res) => {
  try {
    const connect = await mongoose.connect(process.env.MONGO_URL);

    console.log("DB Connected");
  } catch (error) {
    console.log("Error is : " + error);
  }
};
