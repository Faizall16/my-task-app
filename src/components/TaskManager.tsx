"use client";

import { useState } from "react";
import { Task } from "@/types/task";
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useToggleTaskStatus,
} from "@/hooks/useTaskQueries";
import { useTaskFilters } from "@/hooks/useTaskFilters";
import TaskForm from "./TaskForm";
import TaskFiltersComponent from "./TaskFilters";
import TaskList from "./TaskList";

export default function TaskManager() {
  const { filters, updateFilters, clearFilters, getBackendFilters } =
    useTaskFilters();

  // TanStack Query hooks
  const {
    data: tasks = [],
    isLoading,
    error,
    refetch,
  } = useTasks(getBackendFilters());
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const toggleStatusMutation = useToggleTaskStatus();

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Client-side filtering for better UX
  const filteredTasks = tasks.filter((task) => {
    if (filters.status && task.status !== filters.status) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        task.title.toLowerCase().includes(searchLower) ||
        task?.description?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const handleAddTask = async (
    taskData: Omit<Task, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      await createTaskMutation.mutateAsync(taskData);
      setShowForm(false);
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  const handleEditTask = async (
    taskData: Omit<Task, "id" | "createdAt" | "updatedAt">
  ) => {
    if (editingTask) {
      try {
        await updateTaskMutation.mutateAsync({
          id: editingTask.id,
          updates: taskData,
        });
        setEditingTask(null);
      } catch (err) {
        console.error("Failed to update task:", err);
      }
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        await deleteTaskMutation.mutateAsync(id);
      } catch (err) {
        console.error("Failed to delete task:", err);
      }
    }
  };

  const handleToggleStatus = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      toggleStatusMutation.toggleStatus(id, task.status);
    }
  };

  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setShowForm(false);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  const handleCancelAdd = () => {
    setShowForm(false);
  };

  const clearError = () => {
    refetch(); // Refetch to clear error
  };

  const loading =
    isLoading ||
    createTaskMutation.isPending ||
    updateTaskMutation.isPending ||
    deleteTaskMutation.isPending;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Task Manager
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Organize your tasks with ease. Add, edit, and track your progress.
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                  Error loading tasks
                </h3>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  {error.message || "An error occurred while loading tasks"}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => refetch()}
                className="bg-red-100 hover:bg-red-200 dark:bg-red-800 dark:hover:bg-red-700 text-red-800 dark:text-red-200 text-sm font-medium px-3 py-1 rounded-md transition-colors"
              >
                Retry
              </button>
              <button
                onClick={clearError}
                className="text-red-400 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
              >
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Button */}
      <div className="flex justify-center mb-8">
        <button
          onClick={() => setShowForm(true)}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Loading...</span>
            </div>
          ) : (
            "+ Add New Task"
          )}
        </button>
      </div>

      {/* Task Form */}
      {(showForm || editingTask) && (
        <div className="mb-8">
          <TaskForm
            task={editingTask || undefined}
            onSubmit={editingTask ? handleEditTask : handleAddTask}
            onCancel={editingTask ? handleCancelEdit : handleCancelAdd}
            loading={loading}
          />
        </div>
      )}

      {/* Filters */}
      <TaskFiltersComponent
        filters={filters}
        onFiltersChange={updateFilters}
        onClearFilters={clearFilters}
        taskCount={filteredTasks.length}
        loading={loading}
      />

      {/* Loading State */}
      {isLoading && !showForm && !editingTask && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading tasks...</p>
        </div>
      )}

      {/* Task List */}
      {!isLoading && (
        <TaskList
          tasks={filteredTasks}
          onEdit={handleEditClick}
          onDelete={handleDeleteTask}
          onToggleStatus={handleToggleStatus}
        />
      )}
    </div>
  );
}
