
import { useState, useEffect } from "react"
import { X, Calendar, Tag, Trash2, Save, Flag, Plus, Check, Square, CheckSquare } from "lucide-react"

const NewTaskModal = ({ isOpen, onClose, onSave, onDelete, columnId, taskToEdit }) => {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [tag, setTag] = useState("General")
    const [priority, setPriority] = useState("Medium") // New Priority State
    const [deadline, setDeadline] = useState("")
    const [subtasks, setSubtasks] = useState([]) // Subtasks array
    const [newSubtask, setNewSubtask] = useState("") // Input for new subtask

    useEffect(() => {
        if (taskToEdit) {
            setTitle(taskToEdit.title || "")
            setDescription(taskToEdit.description || "")
            setTag(taskToEdit.tag || "General")
            setPriority(taskToEdit.priority || "Medium")
            setDeadline(taskToEdit.deadline || "")
            setSubtasks(taskToEdit.subtasks || [])
        } else {
            // Reset for new task
            setTitle("")
            setDescription("")
            setTag("General")
            setPriority("Medium")
            setDeadline("")
            setSubtasks([])
        }
        setNewSubtask("")
    }, [taskToEdit, isOpen])

    if (!isOpen) return null

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!title.trim()) return

        onSave({
            id: taskToEdit?.id,
            title,
            description,
            tag,
            priority,
            deadline,
            subtasks,
            columnId
        })

        if (!taskToEdit) {
            setTitle("")
            setDescription("")
            setTag("General")
            setPriority("Medium")
            setDeadline("")
            setSubtasks([])
        }
        onClose()
    }

    // Subtask handlers
    const addSubtask = () => {
        if (!newSubtask.trim()) return
        setSubtasks(prev => [...prev, {
            id: `subtask-${Date.now()}`,
            title: newSubtask.trim(),
            completed: false
        }])
        setNewSubtask("")
    }

    const toggleSubtask = (subtaskId) => {
        setSubtasks(prev => prev.map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
        ))
    }

    const removeSubtask = (subtaskId) => {
        setSubtasks(prev => prev.filter(st => st.id !== subtaskId))
    }

    const handleDelete = () => {
        if (onDelete && taskToEdit) {
            onDelete(taskToEdit.id)
            onClose()
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md max-h-[90vh] glass-panel rounded-2xl shadow-2xl border border-white/20 flex flex-col overflow-hidden">
                {/* Fixed Header */}
                <div className="flex items-center justify-between p-6 pb-4 border-b border-white/10 shrink-0">
                    <h2 className="text-xl font-bold text-white">{taskToEdit ? "Edit Task" : "New Task"}</h2>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <form onSubmit={handleSubmit} className="space-y-4 p-6 pt-4 overflow-y-auto custom-scrollbar flex-1">
                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Title</label>
                        <input
                            id="task-title"
                            name="title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What needs to be done?"
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-black/30 transition-all"
                            autoFocus
                            autoComplete="off"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add details..."
                            rows={3}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 focus:bg-black/30 transition-all resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Tag</label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={14} />
                                <select
                                    id="task-tag"
                                    name="tag"
                                    value={tag}
                                    onChange={(e) => setTag(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-white focus:outline-none focus:border-purple-500/50 appearance-none cursor-pointer hover:bg-black/30 transition-colors"
                                >
                                    <option value="General" className="bg-[#2a2a40]">General</option>
                                    <option value="Dev" className="bg-[#2a2a40]">Dev</option>
                                    <option value="Design" className="bg-[#2a2a40]">Design</option>
                                    <option value="Strategy" className="bg-[#2a2a40]">Strategy</option>
                                    <option value="Meeting" className="bg-[#2a2a40]">Meeting</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Priority</label>
                            <div className="relative">
                                <Flag className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={14} />
                                <select
                                    id="task-priority"
                                    name="priority"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-white focus:outline-none focus:border-purple-500/50 appearance-none cursor-pointer hover:bg-black/30 transition-colors"
                                >
                                    <option value="Low" className="bg-[#2a2a40]">Low</option>
                                    <option value="Medium" className="bg-[#2a2a40]">Medium</option>
                                    <option value="High" className="bg-[#2a2a40]">High</option>
                                    <option value="Urgent" className="bg-[#2a2a40]">Urgent</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">Deadline</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none z-10" size={14} />
                            <input
                                id="task-deadline"
                                name="deadline"
                                type="date"
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                className="w-full bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50 hover:bg-black/30 transition-all cursor-pointer [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100"
                            />
                        </div>
                    </div>

                    {/* Subtasks Section */}
                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">
                            Subtasks {subtasks.length > 0 && `(${subtasks.filter(s => s.completed).length}/${subtasks.length})`}
                        </label>

                        {/* Existing subtasks */}
                        {subtasks.length > 0 && (
                            <div className="space-y-1.5 mb-3">
                                {subtasks.map(subtask => (
                                    <div
                                        key={subtask.id}
                                        className="flex items-center gap-2 group bg-black/10 rounded-lg px-3 py-2"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleSubtask(subtask.id)}
                                            className="text-white/60 hover:text-white transition-colors"
                                        >
                                            {subtask.completed
                                                ? <CheckSquare size={16} className="text-emerald-400" />
                                                : <Square size={16} />
                                            }
                                        </button>
                                        <span className={`flex-1 text-sm ${subtask.completed ? 'text-white/40 line-through' : 'text-white/80'}`}>
                                            {subtask.title}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeSubtask(subtask.id)}
                                            className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add subtask input */}
                        <div className="flex gap-2">
                            <input
                                id="new-subtask"
                                name="newSubtask"
                                type="text"
                                value={newSubtask}
                                onChange={(e) => setNewSubtask(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault()
                                        addSubtask()
                                    }
                                }}
                                placeholder="Add a subtask..."
                                className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-purple-500/50"
                                autoComplete="off"
                            />
                            <button
                                type="button"
                                onClick={addSubtask}
                                disabled={!newSubtask.trim()}
                                className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>


                    <div className="pt-4 flex justify-between gap-3">
                        {taskToEdit ? (
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-2"
                            >
                                <Trash2 size={16} />
                                Delete
                            </button>
                        ) : <div></div>}

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2 text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 rounded-lg shadow-lg shadow-purple-900/20 transition-all transform active:scale-95 flex items-center gap-2"
                            >
                                <Save size={16} />
                                {taskToEdit ? "Save Changes" : "Create Task"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default NewTaskModal
