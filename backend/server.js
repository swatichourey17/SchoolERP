// const express = require("express");
// const dotenv = require("dotenv");
// const connectDB = require("./config/db");
// const cors = require("cors");

// dotenv.config();
// connectDB();

// const app = express();
// app.use(express.json());

// // ✅ CORS Middleware
// app.use(
//   cors({
//     origin: "http://localhost:5173", // frontend URL
//     credentials: true,
//   }),
// );

// app.use("/api/auth", require("./routes/authRoutes"));

// app.listen(process.env.PORT, () =>
//   console.log(`Server running on port ${process.env.PORT}`),
// );

const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");

dotenv.config();
connectDB();

const app = express();

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};

app.use(cors(corsOptions)); // ✅ bas itna hi kaafi hai
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
