import { useState, useRef, useEffect } from "react"
import { Filter, X, Calendar, Tag, AlertCircle, ChevronDown } from "lucide-react"

const FilterDropdown = ({
    isOpen,
    onClose,
    filters,
    setFilters,
    allTags,
    priorities,
    onClear
}) => {
    const dropdownRef = useRef(null)

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                onClose()
            }
        }
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside)
        }
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen, onClose])

    if (!isOpen) return null

    const hasFilters = filters.tag || filters.priority || filters.deadline

    return (
        <div
            ref={dropdownRef}
            className="absolute top-full right-0 mt-2 w-72 glass-panel rounded-xl shadow-2xl border border-white/10 overflow-hidden z-50 animate-scaleIn"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-white/10">
                <span className="text-sm font-semibold text-white">Filters</span>
                {hasFilters && (
                    <button
                        onClick={onClear}
                        className="text-xs text-white/50 hover:text-white px-2 py-1 hover:bg-white/10 rounded transition-colors"
                    >
                        Clear all
                    </button>
                )}
            </div>

            <div className="p-3 space-y-4">
                {/* Tag Filter */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
                        <Tag size={12} />
                        Tag
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {allTags.length === 0 ? (
                            <span className="text-xs text-white/30">No tags available</span>
                        ) : (
                            allTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => setFilters(prev => ({
                                        ...prev,
                                        tag: prev.tag === tag ? null : tag
                                    }))}
                                    className={`px-2.5 py-1 text-xs rounded-full border transition-all ${filters.tag === tag
                                            ? 'bg-indigo-500/30 border-indigo-400/50 text-indigo-200'
                                            : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20'
                                        }`}
                                >
                                    {tag}
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Priority Filter */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
                        <AlertCircle size={12} />
                        Priority
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {priorities.map(priority => {
                            const colors = {
                                Urgent: 'bg-red-500/30 border-red-400/50 text-red-200',
                                High: 'bg-orange-500/30 border-orange-400/50 text-orange-200',
                                Medium: 'bg-blue-500/30 border-blue-400/50 text-blue-200',
                                Low: 'bg-slate-500/30 border-slate-400/50 text-slate-200'
                            }
                            return (
                                <button
                                    key={priority}
                                    onClick={() => setFilters(prev => ({
                                        ...prev,
                                        priority: prev.priority === priority ? null : priority
                                    }))}
                                    className={`px-2.5 py-1 text-xs rounded-full border transition-all ${filters.priority === priority
                                            ? colors[priority]
                                            : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20'
                                        }`}
                                >
                                    {priority}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Deadline Filter */}
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-white/50 uppercase tracking-wider mb-2">
                        <Calendar size={12} />
                        Deadline
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { value: 'today', label: 'Today' },
                            { value: 'this-week', label: 'This Week' },
                            { value: 'overdue', label: 'Overdue' }
                        ].map(({ value, label }) => (
                            <button
                                key={value}
                                onClick={() => setFilters(prev => ({
                                    ...prev,
                                    deadline: prev.deadline === value ? null : value
                                }))}
                                className={`px-2.5 py-1 text-xs rounded-full border transition-all ${filters.deadline === value
                                        ? value === 'overdue'
                                            ? 'bg-red-500/30 border-red-400/50 text-red-200'
                                            : 'bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default FilterDropdown
