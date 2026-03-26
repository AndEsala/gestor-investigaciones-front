import type { Task } from "./task";

export interface Project {
    id?: number;
    name: string;
    description: string;
    status: string;
    tasks?: Task[];
}