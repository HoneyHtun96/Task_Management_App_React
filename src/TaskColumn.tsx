import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Task } from './types';
import TaskCard from './TaskCard';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTimes } from '@fortawesome/free-solid-svg-icons';
import { v4 as uuidv4 } from 'uuid';

const getTaskCounter = () => {
    const saved = localStorage.getItem('taskCounter');
    return saved ? parseInt(saved, 10) : 1;
};

const setTaskCounter = (value: number) => {
    localStorage.setItem('taskCounter', value.toString());
};

const generateTaskCode = () => {
    const counter = getTaskCounter();
    setTaskCounter(counter + 1);
    return `TASK-${counter}`;
};

interface Props {
    status: Task['status'];
    tasks: Task[];
    onUpdate: (id: string, updatedTask: Partial<Task>) => void;
    onDelete: (id: string) => void;
    onMove: (id: string, newStatus: Task['status']) => void;
    onAdd?: (task: Task) => void;
}

const TaskColumn: React.FC<Props> = ({
    status,
    tasks,
    onUpdate,
    onDelete,
    onMove,
    onAdd,
}) => {
    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [showError, setShowError] = useState(false);

    const { setNodeRef } = useDroppable({ id: status });

    const handleAdd = () => {
        if (!title.trim()) {
            setShowError(true);
            return;
        }

        const newTask: Task = {
            id: uuidv4(),
            code: generateTaskCode(),
            title,
            description: desc.trim() || undefined,
            status,
            priority: 'Normal',
        };

        onAdd?.(newTask);
        setTitle('');
        setDesc('');
        setShowForm(false);
    };

    return (
        <div ref={setNodeRef} className="bg-gray-200 p-4 rounded min-h-[300px]">
            <div className="flex justify-between items-center mb-2">
                <h2 className="font-bold text-lg">
                    {status}
                    <span className="text-sm text-gray-100 bg-gray-600 px-1 ms-1 rounded">
                        {tasks.length}
                    </span>
                </h2>
            </div>

            {/* Render tasks */}
            {tasks.map((task) => (
                <TaskCard
                    task={task}
                    key={task.id}
                    deleteTask={onDelete}
                    updateTask={onUpdate}
                    onMove={onMove}
                />
            ))}

            {/* Add task form */}
            {showForm && (
                <div className="bg-white p-3 rounded mb-3 space-y-2">
                    <input
                        className={`w-full border px-2 p-1 rounded ${title.trim() === '' && showError ? 'border-red-500' : ''}`}
                        placeholder="Title *"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            if (showError) setShowError(false);
                        }}
                    />
                    {showError && (
                        <p className="text-red-500 text-xs">Title is required.</p>
                    )}
                    <textarea
                        className="w-full border px-2 p-1 rounded"
                        placeholder="Description"
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={handleAdd}
                            className="bg-green-500 text-white text-xs px-2 py-1 rounded"
                        >
                            Add
                        </button>
                    </div>
                </div>
            )}

            {/* Show "Create" button if status is "To Do" */}
            {status === 'To Do' && (
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="text-xs bg-blue-500 text-white px-2 py-1 rounded flex items-center gap-1"
                >
                    <FontAwesomeIcon icon={showForm ? faTimes : faPlus} />
                    {showForm ? 'Cancel' : 'Create'}
                </button>
            )}
        </div>
    );
};

export default TaskColumn;