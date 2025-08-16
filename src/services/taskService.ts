import apiService, { PaginatedResponse } from "./api";
import { Task } from "@/types/task";

// DTOs matching the backend structure
export interface CreateTaskDto {
  title: string;
  description?: string;
  status: "TO_DO" | "IN_PROGRESS" | "DONE";
}

export type UpdateTaskDto = Partial<Omit<CreateTaskDto, "status">> & {
  status?: "TO_DO" | "IN_PROGRESS" | "DONE";
};

export interface QueryTaskDto {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

// Convert frontend status to backend status
const mapStatusToBackend = (
  status: "TO_DO" | "IN_PROGRESS" | "DONE"
): "TO_DO" | "IN_PROGRESS" | "DONE" => {
  return status === "DONE" ? "DONE" : "TO_DO";
};

// Convert backend status to frontend status
const mapStatusFromBackend = (status: string): "TO_DO" | "IN_PROGRESS" | "DONE" => {
  return status === "DONE" ? "DONE" : "TO_DO";
};

// Convert backend task to frontend task
const mapTaskFromBackend = (backendTask: Record<string, unknown>): Task => {
  return {
    id: backendTask.id as string,
    title: backendTask.title as string,
    description: (backendTask.description as string) || "",
    status: mapStatusFromBackend(backendTask.status as string),
    createdAt: new Date(backendTask.createdAt as string),
    updatedAt: new Date(backendTask.updatedAt as string),
  };
};

// Convert frontend task to backend task
const mapTaskToBackend = (
  task: Omit<Task, "id" | "createdAt" | "updatedAt">
): CreateTaskDto => {
  return {
    title: task.title,
    description: task.description,
    status: mapStatusToBackend(task.status),
  };
};

export class TaskService {
  // Get all tasks with optional filtering and pagination
  async getTasks(query: QueryTaskDto = {}): Promise<Task[]> {
    try {
      const queryParams = new URLSearchParams();

      if (query.page) queryParams.append("page", query.page.toString());
      if (query.limit) queryParams.append("limit", query.limit.toString());
      if (query.status) queryParams.append("status", query.status);
      if (query.search) queryParams.append("search", query.search);

      const endpoint = `/tasks${
        queryParams.toString() ? `?${queryParams.toString()}` : ""
      }`;
      const response = await apiService.get<
        PaginatedResponse<Record<string, unknown>>
      >(endpoint);

      return response.data.map(mapTaskFromBackend);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      throw error;
    }
  }

  // Get a single task by ID
  async getTask(id: string): Promise<Task> {
    try {
      const response = await apiService.get<Record<string, unknown>>(
        `/tasks/${id}`
      );
      return mapTaskFromBackend(response);
    } catch (error) {
      console.error(`Failed to fetch task ${id}:`, error);
      throw error;
    }
  }

  // Create a new task
  async createTask(
    taskData: Omit<Task, "id" | "createdAt" | "updatedAt">
  ): Promise<Task> {
    try {
      const backendData = mapTaskToBackend(taskData);
      const response = await apiService.post<Record<string, unknown>>(
        "/tasks",
        backendData
      );
      return mapTaskFromBackend(response);
    } catch (error) {
      console.error("Failed to create task:", error);
      throw error;
    }
  }

  // Update an existing task
  async updateTask(
    id: string,
    updates: Partial<Omit<Task, "id" | "createdAt" | "updatedAt">>
  ): Promise<Task> {
    try {
      // Convert status if it's being updated
      const backendUpdates: UpdateTaskDto = { ...updates };
      if (updates.status) {
        backendUpdates.status = mapStatusToBackend(updates.status);
      }

      const response = await apiService.patch<Record<string, unknown>>(
        `/tasks/${id}`,
        backendUpdates
      );
      return mapTaskFromBackend(response);
    } catch (error) {
      console.error(`Failed to update task ${id}:`, error);
      throw error;
    }
  }

  // Delete a task
  async deleteTask(id: string): Promise<void> {
    try {
      await apiService.delete(`/tasks/${id}`);
    } catch (error) {
      console.error(`Failed to delete task ${id}:`, error);
      throw error;
    }
  }
}

export const taskService = new TaskService();
export default taskService;
