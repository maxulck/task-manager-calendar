export type TaskStatus = "pending" | "completed";

export interface Task {
  _id: string;
  title: string;
  description: string;
  date: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}
