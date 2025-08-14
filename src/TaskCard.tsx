import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight, faEdit } from '@fortawesome/free-solid-svg-icons';
import { useDraggable } from '@dnd-kit/core';
import { Task, TaskData } from './types';

interface TaskCardProps {
    task: Task;
    deleteTask: (id: string) => void;
    updateTask: (id: string, data: Partial<TaskData>) => void;
    onMove: (id: string, newStatus: "To Do" | "In Progress" | "Done") => void;
}

export default function TaskCard({ task, deleteTask, updateTask }: TaskCardProps) {
    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState(task.title);
    const [desc, setDesc] = useState(task.description || '');
    const [showError, setShowError] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [showStatusMenu, setShowStatusMenu] = useState(false);
    const [showPriorityMenu, setShowPriorityMenu] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: task.id,
        data: { task },
    });

    const style = {
        transform: transform
            ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
            : undefined,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 'auto',
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
                setShowStatusMenu(false);
                setShowPriorityMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSave = () => {
        if (title.trim() === '') {
            setShowError(true);
            return;
        }
        updateTask(task.id, { title, description: desc });
        setEditing(false);
    };

    const handleStatusChange = (newStatus: Task['status']) => {
        updateTask(task.id, { status: newStatus });
        setDropdownOpen(false);
        setShowStatusMenu(false);
    };

    const handlePriorityChange = (newPriority: NonNullable<Task['priority']>) => {
        updateTask(task.id, { priority: newPriority });
        setDropdownOpen(false);
        setShowPriorityMenu(false);
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`relative p-4 mb-2 rounded shadow bg-white border-l-4 cursor-grab ${
                task.status === 'Done' ? 'bg-gray-300' : ''
            } ${
                task.priority === 'High'
                    ? 'border-red-500 bg-red-50'
                    : task.priority === 'Medium'
                    ? 'border-amber-500 bg-amber-50'
                    : task.priority === 'Low'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200'
            }`}
            {...listeners}
            {...attributes}
        >
            {editing ? (
                <>
                    <input
                        className={`w-full border px-2 p-1 mb-2 rounded ${
                            title.trim() === '' && showError ? 'border-red-500' : ''
                        }`}
                        placeholder="Title *"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            if (showError) setShowError(false);
                        }}
                    />
                    {showError && <p className="text-red-500 text-xs">Title is required.</p>}
                    <textarea
                        className="border w-full px-2 py-1 mb-2 rounded"
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            className="bg-green-500 text-white text-xs px-2 py-1 rounded"
                            onClick={handleSave}
                        >
                            Save
                        </button>
                        <button
                            className="bg-gray-500 text-white text-xs px-2 py-1 rounded"
                            onClick={() => setEditing(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <div className="absolute top-1 right-2 pe-2" ref={dropdownRef}>
                        <button
                            onClick={() => {
                                setDropdownOpen((prev) => !prev);
                                setShowStatusMenu(false);
                                setShowPriorityMenu(false);
                            }}
                            className="text-gray-600 hover:text-black text-lg font-bold"
                        >
                            ...
                        </button>

                        {dropdownOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white border shadow-lg rounded z-50">
                                <button
                                    onClick={() => {
                                        setShowStatusMenu(true);
                                        setShowPriorityMenu(false);
                                    }}
                                    className="w-full px-4 py-2 hover:bg-gray-100 text-sm flex items-center justify-between"
                                >
                                    <span>Change Status</span>
                                    <FontAwesomeIcon icon={faChevronRight} />
                                </button>
                                <button
                                    onClick={() => {
                                        setShowPriorityMenu(true);
                                        setShowStatusMenu(false);
                                    }}
                                    className="w-full px-4 py-2 hover:bg-gray-100 text-sm flex items-center justify-between"
                                >
                                    <span>Priority</span>
                                    <FontAwesomeIcon icon={faChevronRight} />
                                </button>
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="w-full text-left px-4 py-2 hover:bg-red-100 text-sm text-red-600"
                                >
                                    Delete
                                </button>
                            </div>
                        )}

                        {showStatusMenu && (
                            <div className="absolute left-6 top-12 w-36 bg-white border shadow-lg rounded z-50">
                                {['To Do', 'In Progress', 'Done'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => handleStatusChange(status as Task['status'])}
                                        className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        )}

                        {showPriorityMenu && (
                            <div className="absolute left-6 top-20 w-36 bg-white border shadow-lg rounded z-50">
                                {['High', 'Medium', 'Low'].map((priority) => (
                                    <button
                                        key={priority}
                                        onClick={() => handlePriorityChange(priority as NonNullable<Task['priority']>)}
                                        className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                                    >
                                        {priority}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="text-md font-bold">{task.title}</div>
                    {task.description && (
                        <p className="text-sm text-gray-600">{task.description}</p>
                    )}
                    <div className="flex justify-between mt-2">
                        <p className={`text-xs font-bold mt-2 ${task.status === 'Done' ? 'line-through' : ''}`}>
                            {task.code}
                        </p>
                        <div className="space-x-1">
                            <button
                                onClick={() => setEditing(true)}
                                className="text-xs px-2 py-1 rounded bg-blue-400 text-white"
                            >
                                <FontAwesomeIcon icon={faEdit} />
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}