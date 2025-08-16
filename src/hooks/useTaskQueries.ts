import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import taskService, { QueryTaskDto } from "@/services/taskService";
import { Task } from "@/types/task";

// Query keys for tasks
export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (filters: QueryTaskDto) => [...taskKeys.lists(), filters] as const,
  details: () => [...taskKeys.all, "detail"] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

// Hook to fetch all tasks with optional filtering
export function useTasks(filters: QueryTaskDto = {}) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => taskService.getTasks(filters),
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Hook to fetch a single task by ID
export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => taskService.getTask(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
}

// Hook to create a new task
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskData: Omit<Task, "id" | "createdAt" | "updatedAt">) =>
      taskService.createTask(taskData),
    onSuccess: (newTask) => {
      // Invalidate and refetch tasks list
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });

      // Optimistically add the new task to the cache
      queryClient.setQueryData(
        taskKeys.list({}),
        (oldData: Task[] | undefined) => {
          if (oldData) {
            return [...oldData, newTask];
          }
          return [newTask];
        }
      );
    },
    onError: (error) => {
      console.error("Failed to create task:", error);
    },
  });
}

// Hook to update an existing task
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<Task, "id" | "createdAt" | "updatedAt">>;
    }) => taskService.updateTask(id, updates),
    onMutate: async ({ id, updates }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });

      // Snapshot the previous value
      const previousTask = queryClient.getQueryData<Task>(taskKeys.detail(id));
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.list({}));

      // Optimistically update the task
      if (previousTask) {
        queryClient.setQueryData<Task>(taskKeys.detail(id), {
          ...previousTask,
          ...updates,
          updatedAt: new Date(),
        });
      }

      // Optimistically update the task in the list
      if (previousTasks) {
        queryClient.setQueryData<Task[]>(
          taskKeys.list({}),
          previousTasks.map((task) =>
            task.id === id
              ? { ...task, ...updates, updatedAt: new Date() }
              : task
          )
        );
      }

      // Return a context object with the snapshotted value
      return { previousTask, previousTasks };
    },
    onError: (err, { id }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousTask) {
        queryClient.setQueryData(taskKeys.detail(id), context.previousTask);
      }
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.list({}), context.previousTasks);
      }
    },
    onSettled: (data, error, { id }) => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

// Hook to delete a task
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });

      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.list({}));

      // Optimistically remove the task from the list
      if (previousTasks) {
        queryClient.setQueryData<Task[]>(
          taskKeys.list({}),
          previousTasks.filter((task) => task.id !== id)
        );
      }

      // Return a context object with the snapshotted value
      return { previousTasks };
    },
    onError: (err, id, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.list({}), context.previousTasks);
      }
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

// Hook to toggle task status
export function useToggleTaskStatus() {
  const updateTask = useUpdateTask();

  return {
    toggleStatus: (id: string, currentStatus: "TO_DO" | "IN_PROGRESS" | "DONE" ) => {
      const newStatus =
        currentStatus === "DONE" ? "DONE" : "TO_DO";
      return updateTask.mutate({ id, updates: { status: newStatus } });
    },
    isLoading: updateTask.isPending,
    error: updateTask.error,
  };
}
