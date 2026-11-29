const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const User = require("./models/userSchema");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors()); // FE and BE issue resolved from this library
app.use(express.json());
dotenv.config();

const PORT = process.env.PORT;
const MONGODB_URL = process.env.MONGODB_URL;

app.get("/", (req, res) => {
  return res.send("Hello from Node js");
});

app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    return res.json({ users });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
});

app.put("/users", async (req, res) => {
  try {
    const { username, _id } = req.body;
    await User.findByIdAndUpdate(_id, { username });
    return res.json({ message: "User Updated!" });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
});

app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete({ _id: id });
    return res.json({ message: "User Deleted!" });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const userExist = await User.findOne({ email: email });
    if (!userExist?.email) {
      return res.status(401).json({ message: "User not registered!" });
    }
    const verifyPass = await bcrypt.compare(password, userExist?.password);
    if (!verifyPass) {
      return res.status(401).json({ message: "Password incorrect" });
    } else {
      return res.json({ message: "User Login successfully!", user: userExist });
    }
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const userExist = await User.findOne({ email: email });
    if (userExist?.email) {
      return res.status(400).json({ message: "User already Exist!" });
    }
    bcrypt.hash(password, 10, async (err, hash) => {
      if (err) {
        return res.status(500).json({ message: "Something went wrong" });
      }
      const user = await User.create({ username, email, password: hash });
      return res.json({ message: "User created successfully!", user });
    });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong" });
  }
});

mongoose
  .connect(MONGODB_URL)
  .then(() => {
    console.log("Mongodb connected");
  })
  .catch((error) => {
    console.log("Mongodb Error", error);
  });

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
