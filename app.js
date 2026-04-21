const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const urlRoutes = require("./routes/url.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/url", urlRoutes);

app.get("/", (req, res) => {
  res.send("API funcionando");
});

app.listen(3000, () => {
  console.log("Servidor en puerto 3000");
});