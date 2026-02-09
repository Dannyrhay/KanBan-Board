
import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Plus, MoreHorizontal, AlertOctagon } from "lucide-react"
import { TaskCard } from "../../tasks"

const Column = ({ column, tasks, onAddTask, onEditTask, onSettings }) => {
    const { id, title, wipLimit } = column
    const { setNodeRef } = useDroppable({
        id: id,
    })

    const isOverLimit = wipLimit > 0 && tasks.length > wipLimit

    return (
        <div className="flex flex-col h-full responsive-column">
            {/* Column Header */}
            <div className={`flex items-center justify-between mb-4 px-1 rounded-lg p-1 ${isOverLimit ? 'bg-red-500/10 border border-red-500/20' : ''}`}>
                <div className="flex items-center gap-2">
                    <h2 className={`font-semibold text-sm tracking-wide ${isOverLimit ? 'text-red-200' : 'text-white/90'}`}>{title}</h2>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isOverLimit
                        ? 'bg-red-500/20 text-red-100'
                        : 'bg-white/10 text-white/60'
                        }`}>
                        {tasks.length}{wipLimit > 0 ? `/${wipLimit}` : ''}
                    </span>
                    {isOverLimit && <AlertOctagon size={14} className="text-red-400" />}
                </div>
                <div className="flex gap-1">
                    <button className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-white transition-colors">
                        <Plus size={16} />
                    </button>
                    <button
                        onClick={onSettings}
                        className="p-1 hover:bg-white/10 rounded text-white/50 hover:text-white transition-colors"
                    >
                        <MoreHorizontal size={16} />
                    </button>
                </div>
            </div>

            {/* Column Content (Glass Panel) */}
            <div
                ref={setNodeRef}
                className={`flex-1 glass-panel rounded-2xl p-3 overflow-hidden flex flex-col min-h-[150px] transition-colors ${isOverLimit ? 'border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : ''
                    }`}
            >
                <SortableContext
                    id={id}
                    items={tasks.map(t => t.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="overflow-y-auto pr-1 flex-1 custom-scrollbar">
                        {tasks.map(task => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onClick={() => onEditTask(task)}
                            />
                        ))}

                        <button
                            onClick={onAddTask}
                            className="w-full py-2.5 mt-2 flex items-center justify-center gap-2 text-white/40 hover:text-white hover:bg-white/5 text-xs font-medium rounded-lg border border-dashed border-white/10 hover:border-white/20 transition-all"
                        >
                            <Plus size={14} />
                            Add Task
                        </button>
                    </div>
                </SortableContext>
            </div>
        </div>
    )
}

export default Column
