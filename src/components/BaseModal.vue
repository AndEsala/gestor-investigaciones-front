<template>
    <Teleport to="body">
        <Transition name="modal">
            <div
                v-if="modelValue"
                class="modal-overlay"
                role="dialog"
                aria-modal="true"
                :aria-labelledby="titleId"
                @click.self="close"
                @keydown.escape="close"
            >
                <div class="modal-container" ref="modalRef" tabindex="-1">
                    <header v-if="$slots.header || title" class="modal-header">
                        <slot name="header">
                            <h2 :id="titleId" class="modal-title">{{ title }}</h2>
                            <button
                                type="button"
                                class="modal-close"
                                aria-label="Cerrar"
                                @click="close"
                            >
                                ×
                            </button>
                        </slot>
                    </header>
                    <div class="modal-body">
                        <slot />
                    </div>
                    <footer v-if="$slots.footer" class="modal-footer">
                        <slot name="footer" />
                    </footer>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';

const props = withDefaults(
    defineProps<{
        modelValue: boolean;
        title?: string;
    }>(),
    { title: '' }
);

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void;
}>();

const modalRef = ref<HTMLElement | null>(null);
const titleId = computed(() => `modal-title-${Math.random().toString(36).slice(2, 9)}`);

function close() {
    emit('update:modelValue', false);
}

watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            setTimeout(() => modalRef.value?.focus(), 0);
        } else {
            document.body.style.overflow = '';
        }
    },
    { immediate: true }
);
</script>

<style scoped>
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 1rem;
}

.modal-container {
    background: var(--color-background, #fff);
    border-radius: 8px;
    max-width: 100%;
    max-height: 90vh;
    overflow: auto;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    outline: none;
}

.modal-container:focus {
    outline: none;
}

.modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--color-border, #eee);
}

.modal-title {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
}

.modal-close {
    background: none;
    border: none;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
    padding: 0.25rem;
    color: var(--color-text, #333);
    opacity: 0.7;
}

.modal-close:hover {
    opacity: 1;
}

.modal-body {
    padding: 1.25rem;
}

.modal-footer {
    padding: 1rem 1.25rem;
    border-top: 1px solid var(--color-border, #eee);
}

.modal-enter-active,
.modal-leave-active {
    transition: opacity 0.2s ease;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
    transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
    opacity: 0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
    transform: scale(0.95);
}
</style>
