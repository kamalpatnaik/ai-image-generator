import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import connectDB from "./mongodb/connection.js";
import postRoutes from "./routes/postRoutes.js";
import hfRoutes from "./routes/hfRoutes.js"; 

dotenv.config();
console.log("HF Key:", process.env.HF_API_KEY); 

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

app.use("/api/v1/post", postRoutes);
app.use("/api/v1/hf", hfRoutes);   

app.get("/", async (req, res) => {
  res.send("Hello from Hugging Face API backend 🚀");
});

const startServer = async () => {
  try {
    await connectDB(process.env.MONGODB_URL); 
    app.listen(8080, () =>
      console.log("Server started on http://localhost:8080")
    );
  } catch (error) {
    console.log(" Server start error:", error);
  }
};

startServer();
