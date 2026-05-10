import { Schema, model } from "mongoose";

export type TaskStatus = "pending" | "completed";

export interface TaskDocument {
  title: string;
  description?: string;
  date: string;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<TaskDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    description: {
      type: String,
      trim: true,
      maxlength: 600,
      default: ""
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/
    },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending"
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

taskSchema.index({ date: 1, status: 1 });

export const Task = model<TaskDocument>("Task", taskSchema);
