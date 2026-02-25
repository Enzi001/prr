const REQUIRED_TOKEN = process.env.API_TOKEN || "SECRET_TOKEN";

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization;

  console.log("ENV TOKEN =", JSON.stringify(REQUIRED_TOKEN));
  console.log("AUTH HEADER =", JSON.stringify(header));

  if (!header || !header.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Unauthorized missing bearer token" });
  }

  const token = header.split(" ")[1];
  if (token !== REQUIRED_TOKEN) {
    return res.status(401).json({ message: "Unauthorized invalid token" });
  }

  req.user = {
    name: "IruugiinNymaa",
    role: "admin",
  };
  next();
};
