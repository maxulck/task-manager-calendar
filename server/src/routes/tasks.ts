import { Router } from "express";
import { Task, TaskStatus } from "../models/Task.js";

const router = Router();
const validStatuses: TaskStatus[] = ["pending", "completed"];

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

router.get("/", async (req, res, next) => {
  try {
    const { status, date, month } = req.query;
    const filter: Record<string, unknown> = {};

    if (typeof status === "string" && validStatuses.includes(status as TaskStatus)) {
      filter.status = status;
    }

    if (isValidDate(date)) {
      filter.date = date;
    } else if (typeof month === "string" && /^\d{4}-\d{2}$/.test(month)) {
      filter.date = { $regex: `^${month}` };
    }

    const tasks = await Task.find(filter).sort({ date: 1, createdAt: 1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description = "", date } = req.body;

    if (typeof title !== "string" || title.trim().length === 0 || !isValidDate(date)) {
      return res.status(400).json({ message: "Title and valid date are required" });
    }

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === "string" ? description.trim() : "",
      date
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { title, description, date, status } = req.body;
    const update: Record<string, unknown> = {};

    if (typeof title === "string") update.title = title.trim();
    if (typeof description === "string") update.description = description.trim();
    if (isValidDate(date)) update.date = date;
    if (validStatuses.includes(status)) update.status = status;

    if (typeof update.title === "string" && update.title.length === 0) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/toggle", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = task.status === "completed" ? "pending" : "completed";
    await task.save();

    res.json(task);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
