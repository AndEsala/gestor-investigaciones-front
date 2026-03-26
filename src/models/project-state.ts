import type { Project } from "./project";
import type { ValidationErrors } from "./validation-errors";

export interface ProjectState {
    projects: Project[];
    isLoading: boolean;
    errorMessage: string | null;
    validationErrors: ValidationErrors | null;
}