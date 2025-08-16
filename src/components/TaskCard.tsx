"use client";

import { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleStatus,
}: TaskCardProps) {
  const isCompleted = task.status === "DONE";

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-md border-l-4 ${
        isCompleted ? "border-l-green-500 opacity-75" : "border-l-blue-500"
      } transition-all duration-200 hover:shadow-lg`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3
              className={`text-lg font-semibold mb-1 ${
                isCompleted
                  ? "line-through text-gray-500"
                  : "text-gray-900 dark:text-white"
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p
                className={`text-sm ${
                  isCompleted
                    ? "text-gray-400"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                {task.description}
              </p>
            )}
          </div>

          {/* Status Toggle */}
          <button
            onClick={() => onToggleStatus(task.id)}
            className={`ml-3 p-2 rounded-full transition-colors ${
              isCompleted
                ? "bg-green-100 text-green-600 hover:bg-green-200 dark:bg-green-900 dark:text-green-400"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400"
            }`}
            title={isCompleted ? "Mark as incomplete" : "Mark as complete"}
          >
            {isCompleted ? "✓" : "○"}
          </button>
        </div>

        {/* Timestamps */}
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
          <span>Created: {task.createdAt.toLocaleDateString()}</span>
          {task.updatedAt > task.createdAt && (
            <span className="ml-3">
              Updated: {task.updatedAt.toLocaleDateString()}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => onEdit(task)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2 px-3 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
