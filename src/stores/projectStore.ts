import type { Project } from "@/models/project";
import type { ProjectState } from "@/models/project-state";
import type { Task } from "@/models/task";
import api from "@/services/api";
import axios from "axios";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useProjectStore = defineStore("project", () => {
    const projects = ref<Project[]>([]);
    const isLoading = ref(false);
    const errorMessage = ref<string | null>(null);
    const validationErrors = ref<ProjectState["validationErrors"]>(null);

    async function fetchProjects() {
        isLoading.value = true;
        errorMessage.value = "";

        try {
            const response = await api.get("/projects");
            projects.value = response.data;
        } catch (error) {
            errorMessage.value =
                "Ocurrió un error al cargar los proyectos. Por favor, intenta de nuevo.";
            console.error("Error fetching projects:", error);
        } finally {
            isLoading.value = false;
        }
    }

    async function createProject(data: Project): Promise<boolean> {
        isLoading.value = true;
        errorMessage.value = null;
        validationErrors.value = null;

        try {
            const response = await api.post<Project>("/projects", data);
            projects.value.push(response.data);
            return true;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 422) {
                validationErrors.value = error.response.data.errors;
            } else {
                errorMessage.value =
                    "Ocurrió un error inesperado al intentar guardar el proyecto.";
            }
            return false;
        } finally {
            isLoading.value = false;
        }
    }

    async function fetchProjectById(id: number): Promise<Project | null> {
        isLoading.value = true;
        errorMessage.value = null;

        try {
            const response = await api.get<Project>(`/projects/${id}`);
            return response.data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                errorMessage.value =
                    error.response.data.message || "El proyecto no fue encontrado.";
            } else {
                errorMessage.value =
                    "Ocurrió un error al cargar los detalles del proyecto.";
            }
            return null;
        } finally {
            isLoading.value = false;
        }
    }

    async function updateProject(projectId: number, projectData: Project): Promise<Project | null> {
        isLoading.value = true;
        errorMessage.value = null;
        validationErrors.value = null;

        try {
            const response = await api.put<Project>(`/projects/${projectId}`, projectData);
            return response.data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 422) {
                validationErrors.value = error.response.data.errors;
            } else {
                errorMessage.value = "Ocurrió un error al intentar actualizar el proyecto.";
            }
            return null;
        } finally {
            isLoading.value = false;
        }
    }

    async function addTaskToProject(taskData: Task): Promise<Task | null> {
        isLoading.value = true;
        errorMessage.value = null;
        validationErrors.value = null;

        try {
            const response = await api.post<Task>("/tasks", taskData);
            return response.data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 422) {
                validationErrors.value = error.response.data.errors;
            } else {
                errorMessage.value =
                    "Ocurrió un error al intentar guardar la tarea.";
            }
            return null;
        } finally {
            isLoading.value = false;
        }
    }

    async function updateTaskStatus(taskId: number, isCompleted: boolean): Promise<boolean> {
        errorMessage.value = null;

        try {
            await api.patch(`/tasks/${taskId}`, { is_completed: isCompleted });
            return true;
        } catch (error) {
            errorMessage.value =
                "Ocurrió un error al actualizar el estado de la tarea.";
            return false;
        }
    }

    async function updateTask(
        taskId: number,
        data: Partial<Pick<Task, "title" | "is_completed">>
    ): Promise<Task | null> {
        errorMessage.value = null;
        validationErrors.value = null;

        try {
            const response = await api.patch<Task>(`/tasks/${taskId}`, data);
            return response.data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 422) {
                validationErrors.value = error.response.data.errors;
            } else {
                errorMessage.value =
                    "Ocurrió un error al actualizar la tarea.";
            }
            return null;
        }
    }

    async function deleteProject(id: number): Promise<boolean> {
        try {
            await api.delete(`/projects/${id}`);
            projects.value = projects.value.filter(p => p.id !== id);
            return true;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                errorMessage.value = error.response.data.message;
            } else {
                errorMessage.value = 'Ocurrió un error al intentar eliminar el proyecto.';
            }
            return false;
        }
    }

    async function deleteTask(id: number): Promise<boolean> {
        try {
            await api.delete(`/tasks/${id}`);
            return true;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                errorMessage.value = error.response.data.message;
            } else {
                errorMessage.value = 'Ocurrió un error al intentar eliminar la tarea.';
            }
            return false;
        }
    }

    return {
        projects,
        isLoading,
        errorMessage,
        validationErrors,
        fetchProjects,
        createProject,
        fetchProjectById,
        updateProject,
        addTaskToProject,
        updateTaskStatus,
        updateTask,
        deleteProject,
        deleteTask,
    };
});
