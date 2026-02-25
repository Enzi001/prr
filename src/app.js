const express = require("express");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// Health check
app.get("/", (req, res) => res.json({ ok: true }));

// ✅ CREATE: POST /students
app.post("/students", async (req, res) => {
  try {
    const { name, email, grade, gpa } = req.body;

    if (!name || !email || grade === undefined) {
      return res
        .status(400)
        .json({ message: "name, email, grade шаардлагатай" });
    }

    const student = await prisma.student.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        grade: Number(grade),
        gpa: gpa === undefined ? 0 : Number(gpa),
      },
    });

    res.status(201).json(student);
  } catch (err) {
    // Unique constraint (email давхцсан гэх мэт)
    if (err.code === "P2002") {
      return res.status(409).json({ message: "email already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ READ ALL: GET /students?search=&grade=&page=&limit=
app.get("/students", async (req, res) => {
  try {
    const { search, grade, page = 1, limit = 10 } = req.query;

    const where = {
      ...(search
        ? {
            OR: [
              { name: { contains: String(search), mode: "insensitive" } },
              { email: { contains: String(search), mode: "insensitive" } },
            ],
          }
        : {}),
      ...(grade ? { grade: Number(grade) } : {}),
    };

    const take = Math.max(1, Number(limit));
    const skip = (Math.max(1, Number(page)) - 1) * take;

    const [items, total] = await Promise.all([
      prisma.student.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.student.count({ where }),
    ]);

    res.json({
      total,
      page: Number(page),
      limit: take,
      items,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ READ ONE: GET /students/:id
app.get("/students/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) return res.status(404).json({ message: "Not found" });

    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ UPDATE (PUT): PUT /students/:id
app.put("/students/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, email, grade, gpa } = req.body;

    // update хийх data-г зөвхөн ирсэн талбаруудаар нь бэлдэнэ
    const data = {};
    if (name !== undefined) data.name = String(name).trim();
    if (email !== undefined) data.email = String(email).trim().toLowerCase();
    if (grade !== undefined) data.grade = Number(grade);
    if (gpa !== undefined) data.gpa = Number(gpa);

    const updated = await prisma.student.update({
      where: { id },
      data,
    });

    res.json(updated);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Not found" });
    }
    if (err.code === "P2002") {
      return res.status(409).json({ message: "email already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ DELETE: DELETE /students/:id
app.delete("/students/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    await prisma.student.delete({ where: { id } });
    res.json({ message: "Deleted" });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Not found" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// graceful shutdown
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
