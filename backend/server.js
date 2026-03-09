const express = require("express");
const cors = require("cors");

const usersRoute = require("./routes/users");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", usersRoute);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});