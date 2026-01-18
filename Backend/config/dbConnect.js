import mongoose from "mongoose";

export const dbConnection = async (req, res) => {
  try {
    const connect = await mongoose.connect(
      "mongodb+srv://mayurladdha123_db_user:W1OxGeRm1WYlFJvr@cluster0.6huxgxx.mongodb.net/users",
    );

    console.log("DB Connected");
  } catch (error) {
    console.log("Error is : " + error);
  }
};
