import React, { useState, useMemo, useEffect } from 'react';
import { taskDB } from './db/db';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import TaskColumn from './TaskColumn';
import { Task } from './types';
import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';

const STATUSES = ['To Do', 'In Progress', 'Done'] as const;

const Board: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [priority, setPriority] = useState<string>('');

    useEffect(() => {
        const fetchTasks = async () => {
            const allTasks = await taskDB.getAllTasks();
            setTasks(allTasks);
        };

        fetchTasks();
    }, []);

    useEffect(() => {
        const handleOffline = () => alert('You are offline!');
        const handleOnline = () => alert('Back online!');

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
        };
    }, []);

    const filteredTasks = useMemo(() => {
        return tasks.filter(
            (task) =>
                (task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    task.description?.toLowerCase().includes(searchTerm.toLowerCase())) &&
                (priority ? task.priority === priority : true)
        );
    }, [tasks, searchTerm, priority]);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const draggedTask = tasks.find((t) => t.id === active.id);
        if (draggedTask && draggedTask.status !== over.id) {
            await taskDB.moveTask(active.id as string, over.id as any);
            setTasks(await taskDB.getAllTasks());
        }
    };

    const addTask = async (newTask: Task) => {
        await taskDB.addTask(newTask);
        setTasks(await taskDB.getAllTasks());
    };

    const updateTask = async (id: string, updatedTask: Partial<Task>) => {
        await taskDB.updateTask(id, updatedTask);
        setTasks(await taskDB.getAllTasks());
    };

    const deleteTask = async (id: string) => {
        await taskDB.deleteTask(id);
        setTasks(await taskDB.getAllTasks());
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="font-bold text-2xl mb-5">Task Management App</h1>

            <div className="flex flex-wrap md:flex-nowrap gap-3 w-full md:w-1/4 mb-4">
                <div className="flex items-center flex-grow border border-gray-300 rounded ps-2">
                    <FontAwesomeIcon icon={faSearch} className="text-gray-500 mr-2" size="lg" />
                    <input
                        type="text"
                        className="flex-1 p-2 outline-none rounded-tr-md rounded-br-md"
                        placeholder="Search Board"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center border border-gray-300 rounded">
                    <select
                        className="p-2 outline-none rounded"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        <option value="">Priority</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {STATUSES.map((status) => (
                        <TaskColumn
                            key={status}
                            status={status}
                            tasks={filteredTasks.filter((t) => t.status === status)}
                            onUpdate={updateTask}
                            onDelete={deleteTask}
                            onMove={taskDB.moveTask}
                            onAdd={status === 'To Do' ? addTask : undefined}
                        />
                    ))}
                </div>
            </DndContext>
        </div>
    );
};

export default Board;