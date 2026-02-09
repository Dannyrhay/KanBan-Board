
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Clock, MoreHorizontal, Flag } from "lucide-react"

const TaskCard = ({ task, isOverlay, onClick }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: task.id })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    }

    // Priority configuration
    const priorityConfig = {
        "Urgent": { color: "text-red-400", border: "border-l-red-500" },
        "High": { color: "text-orange-400", border: "border-l-orange-500" },
        "Medium": { color: "text-blue-400", border: "border-l-blue-500" },
        "Low": { color: "text-slate-400", border: "border-l-slate-500" }
    }

    // Default to Medium if undefined
    const priority = priorityConfig[task.priority] || priorityConfig["Medium"]

    // Wrap onClick to prevent triggering during drag
    const handleClick = (e) => {
        if (!isDragging && onClick) {
            onClick()
        }
    }

    if (isOverlay) {
        return (
            <div className={`glass-card rounded-xl p-4 mb-3 text-left shadow-2xl bg-[#4a4a6a]/90 border-white/20 border-l-4 ${priority.border}`}>
                <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${task.tagColor || 'bg-gray-500/20 text-gray-200'}`}>
                        {task.tag}
                    </span>
                    <div className="flex items-center gap-2">
                        {task.priority && task.priority !== "Medium" && task.priority !== "Low" && (
                            <Flag size={12} className={priority.color} fill="currentColor" />
                        )}
                    </div>
                </div>

                <h3 className="text-sm font-medium text-white mb-1.5 leading-snug">
                    {task.title}
                </h3>
            </div>
        )
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={handleClick}
            className={`glass-card rounded-xl p-4 mb-3 text-left group cursor-grab active:cursor-grabbing touch-none hover:border-purple-500/40 transition-colors border-l-4 ${priority.border}`}
        >
            <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${task.tagColor || 'bg-gray-500/20 text-gray-200'}`}>
                    {task.tag}
                </span>
                <div className="flex items-center gap-2">
                    {/* Show flag icon for High/Urgent tasks */}
                    {task.priority && (task.priority === "High" || task.priority === "Urgent") && (
                        <Flag size={12} className={priority.color} fill="currentColor" />
                    )}
                    <button
                        className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                            e.stopPropagation()
                            onClick && onClick()
                        }}
                    >
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </div>

            <h3 className="text-sm font-medium text-white mb-1.5 leading-snug">
                {task.title}
            </h3>

            {task.description && (
                <p className="text-xs text-slate-300 mb-3 line-clamp-2 font-light">
                    {task.description}
                </p>
            )}

            {/* Subtask Progress */}
            {task.subtasks && task.subtasks.length > 0 && (
                <div className="mb-2">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-white/50 font-medium">
                            {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length} subtasks
                        </span>
                        <span className="text-[10px] text-white/40">
                            {Math.round((task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100)}%
                        </span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-300"
                            style={{
                                width: `${(task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100}%`
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                <div className="flex items-center gap-1.5 text-slate-400">
                    <Clock size={12} />
                    <span className="text-[10px] font-medium">{task.deadline}</span>
                </div>

                {task.assignee && (
                    <img
                        src={task.assignee}
                        alt="Assignee"
                        className="w-6 h-6 rounded-full border border-white/10"
                    />
                )}
            </div>
        </div>
    )
}

export default TaskCard
