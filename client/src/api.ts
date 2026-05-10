import { Task, TaskStatus } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers
    },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message ?? "Request failed");
  }

  if (response.status === 204) return undefined as T;
  return response.json();
}

export function getTasks(params: { month?: string; status?: TaskStatus | "all" }) {
  const query = new URLSearchParams();

  if (params.month) query.set("month", params.month);
  if (params.status && params.status !== "all") query.set("status", params.status);

  return request<Task[]>(`/tasks?${query.toString()}`);
}

export function createTask(data: { title: string; description: string; date: string }) {
  return request<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export function updateTask(id: string, data: Partial<Pick<Task, "title" | "description" | "date" | "status">>) {
  return request<Task>(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data)
  });
}

export function toggleTask(id: string) {
  return request<Task>(`/tasks/${id}/toggle`, {
    method: "PATCH"
  });
}

export function deleteTask(id: string) {
  return request<void>(`/tasks/${id}`, {
    method: "DELETE"
  });
}
