<template>
    <div class="task-list-wrapper">
        <ul v-if="tasks.length > 0" class="task-list" role="list">
            <li
                v-for="task in tasks"
                :key="task.id"
                class="task-item"
            >
                <label class="task-label">
                    <input
                        type="checkbox"
                        :checked="task.is_completed"
                        :disabled="disabled"
                        @change="$emit('toggle', task)"
                        aria-label="Marcar tarea como completada"
                    />
                    <template v-if="editingTaskId === task.id">
                        <input
                            ref="editInputRef"
                            type="text"
                            class="task-title-input"
                            :value="editTitle"
                            :disabled="disabled"
                            aria-label="Título de la tarea"
                            @input="editTitle = ($event.target as HTMLInputElement).value"
                            @keydown.enter.prevent="submitTaskTitleEdit(task.id)"
                            @keydown.escape.prevent="cancelTaskTitleEdit"
                        />
                        <button
                            type="button"
                            class="task-edit-cancel-btn"
                            aria-label="Cancelar edición"
                            :disabled="disabled"
                            @click.stop="cancelTaskTitleEdit"
                        >
                            Cancelar
                        </button>
                    </template>
                    <template v-else>
                        <span
                            :class="{ 'task-title-completed': task.is_completed }"
                            class="task-title-text"
                        >
                            {{ task.title }}
                        </span>
                        <button
                            type="button"
                            class="task-edit-btn"
                            aria-label="Editar título"
                            :disabled="disabled"
                            @click.stop="startTaskTitleEdit(task)"
                        >
                            ✎
                        </button>
                    </template>
                </label>
                <button
                    type="button"
                    class="task-delete-btn"
                    aria-label="Eliminar tarea"
                    :disabled="disabled"
                    @click="$emit('delete', task.id)"
                >
                    ×
                </button>
            </li>
        </ul>
        <p v-else class="task-list-empty">
            <slot name="empty">
                {{ emptyMessage }}
            </slot>
        </p>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import type { Task } from '@/models/task';

withDefaults(
    defineProps<{
        tasks: Task[];
        disabled?: boolean;
        emptyMessage?: string;
    }>(),
    {
        disabled: false,
        emptyMessage: 'Aún no hay tareas asignadas a este proyecto.',
    }
);

const emit = defineEmits<{
    (e: 'toggle', task: Task): void;
    (e: 'delete', taskId: number | undefined): void;
    (e: 'updateTitle', payload: { taskId: number; title: string }): void;
}>();

const editingTaskId = ref<number | null>(null);
const editTitle = ref('');
const editInputRef = ref<HTMLInputElement | null>(null);

function startTaskTitleEdit(task: Task) {
    if (editingTaskId.value != null) return;
    editingTaskId.value = task.id ?? null;
    editTitle.value = task.title;
    nextTick(() => {
        const el = editInputRef.value;
        const input = Array.isArray(el) ? el[0] : el;
        if (input && typeof input.focus === 'function') input.focus();
    });
}

function cancelTaskTitleEdit() {
    editingTaskId.value = null;
    editTitle.value = '';
}

function submitTaskTitleEdit(taskId: number | undefined) {
    if (taskId == null) return;
    const title = editTitle.value.trim();
    if (!title) return;
    emit('updateTitle', { taskId, title });
    editingTaskId.value = null;
    editTitle.value = '';
}

watch(editingTaskId, (id) => {
    if (id == null) editTitle.value = '';
});
</script>

<style scoped>
.task-list-wrapper {
    min-height: 120px;
}

.task-list {
    list-style: none;
    padding: 0;
    margin: 0;
}

.task-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.6rem 0.75rem;
    margin-bottom: 0.5rem;
    background: var(--color-background, #fff);
    border: 1px solid #e0e0e0;
    border-radius: 6px;
}

.task-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
    min-width: 0;
    cursor: pointer;
}

.task-label input[type="checkbox"] {
    flex-shrink: 0;
}

.task-title-text {
    flex: 1;
    min-width: 0;
}

.task-title-input {
    flex: 1;
    min-width: 0;
    padding: 0.25rem 0.5rem;
    font-size: inherit;
    border: 1px solid #1976d2;
    border-radius: 4px;
}

.task-title-input:focus {
    outline: none;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.task-edit-cancel-btn {
    flex-shrink: 0;
    padding: 0.2rem 0.5rem;
    font-size: 0.8rem;
    border: 1px solid #ccc;
    background: #f5f5f5;
    color: #333;
    border-radius: 4px;
    cursor: pointer;
}

.task-edit-cancel-btn:hover:not(:disabled) {
    background: #eee;
}

.task-edit-btn {
    flex-shrink: 0;
    width: 1.5rem;
    height: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: #666;
    font-size: 0.9rem;
    cursor: pointer;
    border-radius: 4px;
    opacity: 0.7;
}

.task-edit-btn:hover:not(:disabled) {
    opacity: 1;
    color: #1976d2;
    background: rgba(25, 118, 210, 0.08);
}

.task-edit-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}

.task-title-completed {
    text-decoration: line-through;
    color: #9e9e9e;
}

.task-delete-btn {
    flex-shrink: 0;
    width: 1.75rem;
    height: 1.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: #c62828;
    font-size: 1.25rem;
    line-height: 1;
    cursor: pointer;
    border-radius: 4px;
}

.task-delete-btn:hover:not(:disabled) {
    background: #ffebee;
    color: #b71c1c;
}

.task-delete-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.task-list-empty {
    margin: 0;
    padding: 1rem;
    color: #757575;
    font-style: italic;
    background: #fafafa;
    border-radius: 6px;
    border: 1px dashed #e0e0e0;
}
</style>
