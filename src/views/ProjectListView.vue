<template>
    <div class="project-list-view">
        <header class="view-header">
            <h1>Listado de Proyectos</h1>
            <button type="button" class="btn btn-primary" @click="openCreateModal">
                Crear proyecto
            </button>
        </header>

        <div v-if="projectStore.isLoading && !isCreateModalOpen" class="loading-state">
            <p>Cargando proyectos...</p>
        </div>

        <div v-else-if="projectStore.errorMessage && !isCreateModalOpen" class="error-state">
            <p class="error-text">{{ projectStore.errorMessage }}</p>
        </div>

        <ul v-else-if="projectStore.projects.length > 0" class="project-list">
            <li
                v-for="project in projectStore.projects"
                :key="project.id"
                class="project-item"
            >
                <h2>{{ project.name }}</h2>
                <p>{{ project.description }}</p>
                <span class="status-badge">{{ project.status }}</span>
                <router-link :to="`/projects/${project.id}`" class="btn btn-link">
                    Ver detalles
                </router-link>
            </li>
        </ul>

        <p
            v-else-if="!projectStore.isLoading"
            class="empty-state"
        >
            No hay proyectos registrados aún.
        </p>

        <BaseModal v-model="isCreateModalOpen" title="Crear nuevo proyecto" @update:modelValue="onModalVisibilityChange">
            <ProjectForm
                v-model="createFormData"
                :loading="projectStore.isLoading"
                :error-message="projectStore.errorMessage"
                :validation-errors="projectStore.validationErrors"
                submit-label="Guardar proyecto"
                @submit="handleCreateSubmit"
            >
                <template #actions>
                    <button
                        type="button"
                        class="btn btn-secondary"
                        @click="closeCreateModal"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        :disabled="projectStore.isLoading"
                        class="btn btn-primary"
                    >
                        {{ projectStore.isLoading ? 'Guardando...' : 'Guardar proyecto' }}
                    </button>
                </template>
            </ProjectForm>
        </BaseModal>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useProjectStore } from '@/stores/projectStore';
import BaseModal from '@/components/BaseModal.vue';
import ProjectForm from '@/components/ProjectForm.vue';
import type { Project } from '@/models/project';

const projectStore = useProjectStore();
const isCreateModalOpen = ref(false);

const createFormData = reactive<Partial<Pick<Project, 'name' | 'description'>>>({
    name: '',
    description: '',
});

function openCreateModal() {
    clearCreateForm();
    clearStoreFormState();
    isCreateModalOpen.value = true;
}

function closeCreateModal() {
    isCreateModalOpen.value = false;
}

function onModalVisibilityChange(isOpen: boolean) {
    if (!isOpen) {
        clearCreateForm();
        clearStoreFormState();
    }
}

function clearCreateForm() {
    createFormData.name = '';
    createFormData.description = '';
}

function clearStoreFormState() {
    projectStore.errorMessage = null;
    projectStore.validationErrors = null;
}

async function handleCreateSubmit(payload: Pick<Project, 'name' | 'description' | 'status'>) {
    const success = await projectStore.createProject(payload as Project);

    if (success) {
        closeCreateModal();
    }
}

onMounted(() => {
    projectStore.fetchProjects();
});
</script>

<style scoped>
.project-list-view {
    padding: 1.5rem;
    max-width: 900px;
    margin: 0 auto;
}

.view-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.view-header h1 {
    margin: 0;
    font-size: 1.5rem;
}

.loading-state,
.error-state,
.empty-state {
    padding: 1rem 0;
}

.error-text {
    color: #c62828;
}

.empty-state {
    color: #666;
    font-style: italic;
}

.project-list {
    list-style: none;
    padding: 0;
    margin: 0;
}

.project-item {
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 1rem 1.25rem;
    margin-bottom: 0.75rem;
    background: var(--color-background-soft, #f8f8f8);
}

.project-item h2 {
    margin: 0 0 0.35rem 0;
    font-size: 1.1rem;
}

.project-item p {
    margin: 0 0 0.5rem 0;
    font-size: 0.9rem;
    color: #555;
}

.status-badge {
    display: inline-block;
    background: #e8e8e8;
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
    margin-right: 0.5rem;
}

.btn {
    padding: 0.5rem 1rem;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    border: none;
    text-decoration: none;
    transition: background-color 0.15s ease;
}

.btn-primary {
    background-color: #4caf50;
    color: white;
}

.btn-primary:hover {
    background-color: #43a047;
}

.btn-secondary {
    background-color: #e0e0e0;
    color: #333;
}

.btn-secondary:hover {
    background-color: #d0d0d0;
}

.btn-link {
    display: inline-block;
    background: transparent;
    color: #1976d2;
}

.btn-link:hover {
    text-decoration: underline;
}
</style>
