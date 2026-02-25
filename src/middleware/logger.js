module.exports = function logger(req, res, next) {
  const start = Date.now();
  const time = new Date().toISOString();

  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(
      `[${time}]  ${req.method} ${req.originalUrl} -> ${res.statusCode}  (${ms}ms)    `,
    );
  });

  next();
};
