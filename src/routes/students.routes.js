const express = require("express");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({ message: "student page" });
});

router.post("/", auth, (req, res) => {
  res.json({
    message: "student created(protected route)",
    user: req.user,
  });
});

module.exports = router;

