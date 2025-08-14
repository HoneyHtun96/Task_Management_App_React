import { create } from 'zustand';
import { Dexie, Table } from 'dexie';
import { Task, TaskData } from '../types';

function cleanObject(obj: Record<string, any>) {
    return Object.fromEntries(
        Object.entries(obj).filter(
            ([_, v]) =>
                v !== undefined &&
                v !== null &&
                !(typeof v === 'number' && isNaN(v))
        )
    );
}

// Dexie DB setup
class TaskDB extends Dexie {
    tasks!: Table<Task, string>;

    constructor() {
        super('taskDB');
        this.version(1).stores({
            tasks: 'id, code, title, status',
        });
    }
}

const db = new TaskDB();

interface TaskStore {
    tasks: Task[];
    fetchTasks: () => Promise<void>;
    addTask: (task: TaskData) => Promise<void>;
    updateTask: (id: string, updatedTask: Partial<TaskData>) => Promise<void>;
    deleteTask: (id: string) => Promise<void>;
    moveTask: (id: string, newStatus: Task['status']) => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
    tasks: [],

    fetchTasks: async () => {
        const tasks = await db.tasks.toArray();
        set({ tasks });
    },

    addTask: async (taskData) => {
        const cleaned = cleanObject(taskData) as Task;
        cleaned.id = crypto.randomUUID();
        await db.tasks.add(cleaned);
        set({ tasks: [...get().tasks, cleaned] });
    },

    updateTask: async (id, updatedTask) => {
        const cleaned = cleanObject(updatedTask);
        await db.tasks.update(id, cleaned);
        set({
            tasks: get().tasks.map((task) =>
                task.id === id ? { ...task, ...cleaned } : task
            ),
        });
    },

    deleteTask: async (id) => {
        await db.tasks.delete(id);
        set({ tasks: get().tasks.filter((task) => task.id !== id) });
    },

    moveTask: async (id, newStatus) => {
        await get().updateTask(id, { status: newStatus });
    },
}));