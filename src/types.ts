export interface Task {
    id: string;
    code: string;
    title: string;
    description?: string;
    status: 'To Do' | 'In Progress' | 'Done';
    priority?: 'Normal' | 'High' | 'Medium' | 'Low';
}

export type TaskData = Omit<Task, 'id'>;