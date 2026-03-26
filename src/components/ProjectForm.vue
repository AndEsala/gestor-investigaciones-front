<template>
    <form @submit.prevent="handleSubmit" class="project-form">
        <div v-if="errorMessage" class="form-alert form-alert-error" role="alert">
            {{ errorMessage }}
        </div>

        <div class="form-group">
            <label for="project-form-name">Nombre del Proyecto</label>
            <input
                id="project-form-name"
                type="text"
                v-model="localData.name"
                :disabled="loading"
                autocomplete="off"
                aria-describedby="project-form-name-error"
                :aria-invalid="!!validationErrors?.name"
            />
            <span
                v-if="validationErrors?.name"
                id="project-form-name-error"
                class="form-validation-error"
                role="alert"
            >
                {{ validationErrors.name[0] }}
            </span>
        </div>

        <div class="form-group">
            <label for="project-form-description">Descripción</label>
            <textarea
                id="project-form-description"
                v-model="localData.description"
                rows="4"
                :disabled="loading"
                aria-describedby="project-form-description-error"
                :aria-invalid="!!validationErrors?.description"
            />
            <span
                v-if="validationErrors?.description"
                id="project-form-description-error"
                class="form-validation-error"
                role="alert"
            >
                {{ validationErrors.description[0] }}
            </span>
        </div>

        <div class="form-actions">
            <slot name="actions">
                <button type="submit" :disabled="loading" class="btn btn-primary">
                    {{ loading ? 'Guardando...' : submitLabel }}
                </button>
            </slot>
        </div>
    </form>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import type { Project } from '@/models/project';
import type { ValidationErrors } from '@/models/validation-errors';

const props = withDefaults(
    defineProps<{
        modelValue?: Partial<Pick<Project, 'name' | 'description'>>;
        loading?: boolean;
        errorMessage?: string | null;
        validationErrors?: ValidationErrors | null;
        submitLabel?: string;
    }>(),
    {
        modelValue: () => ({}),
        loading: false,
        errorMessage: null,
        validationErrors: null,
        submitLabel: 'Guardar Proyecto',
    }
);

const emit = defineEmits<{
    (e: 'submit', payload: Pick<Project, 'name' | 'description' | 'status'>): void;
    (e: 'update:modelValue', value: Partial<Pick<Project, 'name' | 'description'>>): void;
}>();

const localData = reactive({
    name: props.modelValue?.name ?? '',
    description: props.modelValue?.description ?? '',
});

watch(
    () => props.modelValue,
    (newVal) => {
        if (newVal?.name !== undefined) localData.name = newVal.name;
        if (newVal?.description !== undefined) localData.description = newVal.description;
    },
    { deep: true }
);

watch(
    [() => localData.name, () => localData.description],
    () => {
        emit('update:modelValue', { name: localData.name, description: localData.description });
    },
    { deep: true }
);

function getDefaultPayload(): Pick<Project, 'name' | 'description' | 'status'> {
    return {
        name: localData.name.trim(),
        description: localData.description.trim(),
        status: 'pending',
    };
}

function handleSubmit() {
    emit('submit', getDefaultPayload());
}
</script>

<style scoped>
.project-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.form-alert {
    padding: 0.75rem 1rem;
    border-radius: 6px;
    font-size: 0.9rem;
}

.form-alert-error {
    background-color: #ffebee;
    color: #c62828;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.form-group label {
    font-weight: 600;
    font-size: 0.9rem;
}

.form-group input,
.form-group textarea {
    padding: 0.5rem 0.75rem;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 1rem;
    font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
    outline: none;
    border-color: #2c3e50;
    box-shadow: 0 0 0 2px rgba(44, 62, 80, 0.15);
}

.form-group input:disabled,
.form-group textarea:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
}

.form-validation-error {
    color: #c62828;
    font-size: 0.85rem;
}

.form-actions {
    margin-top: 0.5rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
}

.btn {
    padding: 0.6rem 1.25rem;
    border: none;
    border-radius: 6px;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease;
}

.btn-primary {
    background-color: #4caf50;
    color: white;
}

.btn-primary:hover:not(:disabled) {
    background-color: #43a047;
}

.btn-primary:disabled {
    background-color: #9e9e9e;
    cursor: not-allowed;
}
</style>
