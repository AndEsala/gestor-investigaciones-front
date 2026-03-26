<template>
    <div class="project-detail">
        <div v-if="projectStore.isLoading" class="project-detail-loading">
            <p>Cargando detalles del proyecto...</p>
        </div>

        <div v-else-if="projectStore.errorMessage && !project" class="project-detail-error">
            <p>{{ projectStore.errorMessage }}</p>
            <router-link to="/projects" class="btn btn-secondary">Volver a la lista</router-link>
        </div>

        <template v-else-if="project">
            <header class="project-detail-header">
                <template v-if="isEditingProject">
                    <input
                        v-model="editName"
                        type="text"
                        class="project-detail-title-input"
                        :disabled="projectStore.isLoading"
                        placeholder="Nombre del proyecto"
                        aria-label="Nombre del proyecto"
                        :aria-invalid="!!projectEditValidation.name"
                    />
                </template>
                <h1 v-else class="project-detail-title">{{ project.name }}</h1>
                <span class="project-detail-status">{{ project.status }}</span>
            </header>

            <section class="project-detail-description">
                <h2 class="section-title">Descripción</h2>
                <template v-if="isEditingProject">
                    <textarea
                        v-model="editDescription"
                        class="project-detail-description-input"
                        rows="4"
                        :disabled="projectStore.isLoading"
                        placeholder="Descripción del proyecto"
                        aria-label="Descripción"
                        :aria-invalid="!!projectEditValidation.description"
                    />
                    <span v-if="projectEditValidation.name" class="project-detail-edit-error" role="alert">
                        {{ projectEditValidation.name }}
                    </span>
                    <span v-if="projectEditValidation.description" class="project-detail-edit-error" role="alert">
                        {{ projectEditValidation.description }}
                    </span>
                </template>
                <p v-else class="project-detail-description-text">{{ project.description }}</p>
            </section>

            <div class="project-detail-edit-actions">
                <template v-if="isEditingProject">
                    <button
                        type="button"
                        class="btn btn-secondary"
                        :disabled="projectStore.isLoading"
                        @click="cancelEditProject"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        class="btn btn-primary"
                        :disabled="projectStore.isLoading || !isEditDirty"
                        @click="submitEditProject"
                    >
                        {{ projectStore.isLoading ? 'Guardando...' : 'Actualizar' }}
                    </button>
                </template>
                <button
                    v-else
                    type="button"
                    class="btn btn-outline"
                    @click="startEditProject"
                >
                    Editar información
                </button>
            </div>

            <section class="project-detail-tasks" aria-labelledby="tasks-heading">
                <h2 id="tasks-heading" class="section-title">Tareas del proyecto</h2>
                <div class="tasks-layout">
                    <div class="tasks-list-column">
                        <TaskList
                            :tasks="project.tasks ?? []"
                            :disabled="projectStore.isLoading"
                            @toggle="handleToggleTask"
                            @delete="handleDeleteTask"
                            @update-title="handleUpdateTaskTitle"
                        />
                    </div>
                    <aside class="tasks-form-column" aria-label="Añadir tarea">
                        <div class="tasks-form-panel">
                            <p class="tasks-form-panel-title">Nueva tarea</p>
                            <AddTaskForm
                                v-model="newTaskTitle"
                                :disabled="projectStore.isLoading"
                                :validation-error="taskValidationError"
                                placeholder="Añadir una nueva tarea..."
                                :submit-label="projectStore.isLoading ? '...' : 'Agregar'"
                                @submit="handleAddTask"
                            />
                        </div>
                    </aside>
                </div>
            </section>

            <footer class="project-detail-footer">
                <router-link to="/projects" class="btn btn-secondary">Volver a la lista</router-link>
                <button
                    type="button"
                    class="btn btn-danger"
                    @click="handleDeleteProject"
                >
                    Eliminar proyecto
                </button>
            </footer>
        </template>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProjectStore } from '@/stores/projectStore';
import TaskList from '@/components/TaskList.vue';
import AddTaskForm from '@/components/AddTaskForm.vue';
import type { Project } from '@/models/project';
import type { Task } from '@/models/task';

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore();

const project = ref<Project | null>(null);
const newTaskTitle = ref('');

const isEditingProject = ref(false);
const editName = ref('');
const editDescription = ref('');

const taskValidationError = computed(() =>
    projectStore.validationErrors?.title?.[0] ?? null
);

const projectEditValidation = computed(() => {
    const errors: { name?: string; description?: string } = {};
    const fromStore = projectStore.validationErrors;
    if (fromStore?.name?.[0]) errors.name = fromStore.name[0];
    if (fromStore?.description?.[0]) errors.description = fromStore.description[0];
    return errors;
});

const isEditDirty = computed(() => {
    if (!project.value) return false;
    return (
        editName.value.trim() !== project.value.name.trim() ||
        editDescription.value.trim() !== (project.value.description ?? '').trim()
    );
});

onMounted(async () => {
    const projectId = Number(route.params.id);
    if (isNaN(projectId)) {
        projectStore.errorMessage = 'El identificador del proyecto no es válido.';
        return;
    }
    project.value = await projectStore.fetchProjectById(projectId);
});

function startEditProject() {
    if (!project.value) return;
    projectStore.errorMessage = null;
    projectStore.validationErrors = null;
    editName.value = project.value.name;
    editDescription.value = project.value.description ?? '';
    isEditingProject.value = true;
}

function cancelEditProject() {
    isEditingProject.value = false;
    projectStore.validationErrors = null;
    editName.value = '';
    editDescription.value = '';
}

function validateProjectEdit(): boolean {
    const name = editName.value.trim();
    if (!name) {
        projectStore.validationErrors = {
            name: ['El nombre del proyecto es obligatorio.'],
        };
        return false;
    }
    projectStore.validationErrors = null;
    return true;
}

async function submitEditProject() {
    if (!project.value?.id) return;
    const name = editName.value.trim();
    const description = editDescription.value.trim();
    if (!validateProjectEdit()) return;

    const payload: Project = {
        ...project.value,
        name,
        description,
        status: project.value.status,
    };

    const updated = await projectStore.updateProject(project.value.id, payload);
    if (updated) {
        project.value.name = updated.name;
        project.value.description = updated.description;
        if (updated.status) project.value.status = updated.status;
        isEditingProject.value = false;
        editName.value = '';
        editDescription.value = '';
    }
}

function ensureTasksArray(): Task[] {
    if (!project.value) return [];
    if (!project.value.tasks) project.value.tasks = [];
    return project.value.tasks;
}

async function handleAddTask() {
    const title = newTaskTitle.value.trim();
    if (!title || !project.value?.id) return;

    const taskData: Task = {
        project_id: project.value.id,
        title,
        is_completed: false,
    };

    const created = await projectStore.addTaskToProject(taskData);
    if (created) {
        ensureTasksArray().push(created);
        newTaskTitle.value = '';
    }
}

async function handleToggleTask(task: Task) {
    if (!task.id) return;
    const nextCompleted = !task.is_completed;
    task.is_completed = nextCompleted;

    const success = await projectStore.updateTaskStatus(task.id, nextCompleted);
    if (!success) {
        task.is_completed = !nextCompleted;
        alert(projectStore.errorMessage ?? 'Error al actualizar la tarea.');
    }
}

async function handleDeleteTask(taskId: number | undefined) {
    if (!taskId) return;
    if (!confirm('¿Estás seguro de que deseas eliminar esta tarea?')) return;

    const success = await projectStore.deleteTask(taskId);
    if (success && project.value?.tasks) {
        project.value.tasks = project.value.tasks.filter((t) => t.id !== taskId);
    } else {
        alert(projectStore.errorMessage ?? 'Error al eliminar la tarea.');
    }
}

async function handleUpdateTaskTitle(payload: { taskId: number; title: string }) {
    const { taskId, title } = payload;
    const trimmed = title.trim();
    if (!trimmed) return;

    const updated = await projectStore.updateTask(taskId, { title: trimmed });
    if (updated && project.value?.tasks) {
        const task = project.value.tasks.find((t) => t.id === taskId);
        if (task) task.title = updated.title;
    } else {
        alert(
            projectStore.errorMessage ??
                projectStore.validationErrors?.title?.[0] ??
                'Error al actualizar el título de la tarea.'
        );
    }
}

async function handleDeleteProject() {
    if (!project.value?.id) return;
    if (
        !confirm(
            '¿Estás seguro de que deseas eliminar todo este proyecto? Esta acción es irreversible.'
        )
    ) {
        return;
    }

    const success = await projectStore.deleteProject(project.value.id);
    if (success) {
        router.push('/projects');
    } else {
        alert(projectStore.errorMessage ?? 'Error al eliminar el proyecto.');
    }
}
</script>

<style scoped>
.project-detail {
    width: 1200px;
    margin: 0 auto;
    padding: 1.5rem;
}

.project-detail-loading,
.project-detail-error {
    padding: 2rem;
    text-align: center;
}

.project-detail-error p {
    margin: 0 0 1rem 0;
    color: #c62828;
}

.project-detail-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 1.5rem;
}

.project-detail-title {
    margin: 0;
    font-size: 1.5rem;
}

.project-detail-title-input {
    flex: 1;
    min-width: 0;
    max-width: 100%;
    padding: 0.35rem 0.5rem;
    font-size: 1.5rem;
    font-weight: 600;
    border: 1px solid #ccc;
    border-radius: 6px;
}

.project-detail-title-input:focus {
    outline: none;
    border-color: #1976d2;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.project-detail-status {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    font-size: 0.85rem;
    font-weight: 600;
    background-color: #e0f7fa;
    color: #006064;
}

.project-detail-description {
    margin-bottom: 2rem;
    padding: 1rem 1.25rem;
    background: var(--color-background-soft, #f8f8f8);
    border-radius: 8px;
}

.section-title {
    margin: 0 0 0.5rem 0;
    font-size: 1rem;
    font-weight: 600;
}

.project-detail-description-text {
    margin: 0;
    color: #444;
    line-height: 1.5;
}

.project-detail-description-input {
    width: 100%;
    padding: 0.75rem 1rem;
    font-size: 1rem;
    line-height: 1.5;
    color: #444;
    border: 1px solid #ccc;
    border-radius: 6px;
    resize: vertical;
    font-family: inherit;
    box-sizing: border-box;
}

.project-detail-description-input:focus {
    outline: none;
    border-color: #1976d2;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.project-detail-edit-error {
    display: block;
    margin-top: 0.5rem;
    color: #c62828;
    font-size: 0.875rem;
}

.project-detail-edit-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 2rem;
}

.project-detail-tasks {
    margin-bottom: 2rem;
}

.project-detail-tasks .section-title {
    margin-bottom: 1rem;
}

/* Same content width as description; list + form share the row */
.tasks-layout {
    display: grid;
    grid-template-columns: 1fr minmax(300px, 380px);
    gap: 1.5rem;
    align-items: start;
}

@media (max-width: 720px) {
    .tasks-layout {
        grid-template-columns: 1fr;
    }
}

.tasks-list-column {
    min-width: 0;
}

.tasks-form-column {
    min-width: 0;
}

.tasks-form-panel {
    padding: 1.25rem;
    background: var(--color-background-soft, #fafafa);
    border: 1px solid #e8e8e8;
    border-radius: 8px;
    position: sticky;
    top: 1rem;
}

.tasks-form-panel-title {
    margin: 0 0 1rem 0;
    font-size: 0.9375rem;
    font-weight: 600;
    color: #333;
}

.project-detail-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding-top: 1.5rem;
    border-top: 1px solid #eee;
}

.btn {
    padding: 0.5rem 1rem;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    border: none;
    text-decoration: none;
    display: inline-block;
    text-align: center;
}

.btn-secondary {
    background-color: #e0e0e0;
    color: #333;
}

.btn-secondary:hover {
    background-color: #d0d0d0;
}

.btn-danger {
    background-color: #c62828;
    color: white;
}

.btn-danger:hover {
    background-color: #b71c1c;
}

.btn-primary {
    background-color: #1976d2;
    color: white;
}

.btn-primary:hover:not(:disabled) {
    background-color: #1565c0;
}

.btn-primary:disabled {
    background-color: #9e9e9e;
    cursor: not-allowed;
}

.btn-outline {
    background: transparent;
    color: #1976d2;
    border: 1px solid #1976d2;
}

.btn-outline:hover {
    background-color: rgba(25, 118, 210, 0.08);
}
</style>
