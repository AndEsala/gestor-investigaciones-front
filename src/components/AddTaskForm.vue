<template>
    <form class="add-task-form" @submit.prevent="handleSubmit">
        <div class="add-task-column">
            <textarea
                ref="inputRef"
                type="text"
                class="add-task-input"
                :value="modelValue"
                :placeholder="placeholder"
                :disabled="disabled"
                aria-label="Título de la nueva tarea"
                aria-describedby="add-task-error"
                :aria-invalid="!!validationError"
                @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
            />
            <button
                type="submit"
                class="btn btn-add-task"
                :disabled="disabled || !modelValue.trim()"
            >
                {{ submitLabel }}
            </button>
        </div>
        <span
            v-if="validationError"
            id="add-task-error"
            class="add-task-error"
            role="alert"
        >
            {{ validationError }}
        </span>
    </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
    modelValue: string;
    disabled?: boolean;
    validationError?: string | null;
    placeholder?: string;
    submitLabel?: string;
}>();

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'submit'): void;
}>();

const inputRef = ref<HTMLInputElement | null>(null);

function handleSubmit() {
    if (!inputRef.value?.value.trim()) return;
    emit('submit');
}

defineExpose({
    focus: () => inputRef.value?.focus(),
});
</script>

<style scoped>
.add-task-form {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.add-task-row {
    display: flex;
    gap: 0.75rem;
    align-items: stretch;
}

.add-task-column {
    display: block;
    width: 100%;
}

.add-task-input {
    width: 100%;
    padding: 0.625rem 1rem;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 1rem;
    margin-bottom: 0.5rem;
    resize: vertical;
}

.add-task-input:focus {
    outline: none;
    border-color: #1976d2;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.15);
}

.add-task-input:disabled {
    background: #f5f5f5;
    cursor: not-allowed;
}

.btn {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
}

.btn-add-task {
    width: 100%;
    background-color: #0288d1;
    color: white;
    padding: 0.625rem 1rem;
}

.btn-add-task:hover:not(:disabled) {
    background-color: #0277bd;
}

.btn-add-task:disabled {
    background-color: #9e9e9e;
    cursor: not-allowed;
}

.add-task-error {
    color: #c62828;
    font-size: 0.85rem;
}
</style>
