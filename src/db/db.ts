import Dexie from 'dexie';
import { Task, TaskData } from '../types';

// Define the database class
export class TaskDB extends Dexie {
    tasks: Dexie.Table<Task, string>;

    constructor() {
        super('TaskDB');
        this.version(1).stores({
            tasks: 'id, code, title, description, status, priority',
        });
        this.tasks = this.table('tasks');
    }

    // Add a new task to the database
    async addTask(task: TaskData): Promise<string> {
        return this.tasks.add({
            ...task,
            id: new Date().getTime().toString(),
        });
    }

    // Fetch all tasks from the database
    async getAllTasks(): Promise<Task[]> {
        return this.tasks.toArray();
    }

    // Update a task by ID
    async updateTask(id: string, updatedTask: Partial<TaskData>): Promise<number> {
        return this.tasks.update(id, updatedTask);
    }

    // Delete a task by ID
    async deleteTask(id: string): Promise<void> {
        return this.tasks.delete(id);
    }

    // Move a task to another status (you can implement this more specifically if needed)
    async moveTask(id: string, newStatus: Task['status']): Promise<void> {
        await this.updateTask(id, { status: newStatus });
    }
}

// Export an instance of the TaskDB class
export const taskDB = new TaskDB();