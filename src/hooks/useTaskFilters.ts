import { useState, useCallback } from "react";
import { TaskFilters } from "@/types/task";

export function useTaskFilters() {
  const [filters, setFilters] = useState<TaskFilters>({
    status: undefined,
    search: undefined,
  });

  const updateFilters = useCallback((newFilters: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      status: undefined,
      search: undefined,
    });
  }, []);

  const getBackendFilters = useCallback(
    () => ({
      status:
        filters.status === "DONE"
          ? "DONE"
          : filters.status === "TO_DO"
          ? "TO_DO"
          : undefined,
      search: filters.search || undefined,
    }),
    [filters]
  );

  return {
    filters,
    updateFilters,
    clearFilters,
    getBackendFilters,
  };
}
