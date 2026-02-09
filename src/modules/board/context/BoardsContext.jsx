import { createContext, useContext, useState, useEffect } from 'react'

const BoardsContext = createContext()

export const useBoards = () => {
    const context = useContext(BoardsContext)
    if (!context) {
        throw new Error('useBoards must be used within a BoardsProvider')
    }
    return context
}

const DEFAULT_BOARD = {
    id: 'default',
    name: 'My Board',
    createdAt: new Date().toISOString()
}

export const BoardsProvider = ({ children }) => {
    const [boards, setBoards] = useState(() => {
        const saved = localStorage.getItem('antigravity-boards')
        return saved ? JSON.parse(saved) : [DEFAULT_BOARD]
    })

    const [activeBoardId, setActiveBoardId] = useState(() => {
        const saved = localStorage.getItem('antigravity-active-board')
        return saved || 'default'
    })

    useEffect(() => {
        localStorage.setItem('antigravity-boards', JSON.stringify(boards))
    }, [boards])

    useEffect(() => {
        localStorage.setItem('antigravity-active-board', activeBoardId)
    }, [activeBoardId])

    const activeBoard = boards.find(b => b.id === activeBoardId) || boards[0]

    const createBoard = (name) => {
        const newBoard = {
            id: `board-${Date.now()}`,
            name: name || `Board ${boards.length + 1}`,
            createdAt: new Date().toISOString()
        }
        setBoards(prev => [...prev, newBoard])
        setActiveBoardId(newBoard.id)
        return newBoard
    }

    const deleteBoard = (boardId) => {
        if (boards.length <= 1) return // Can't delete the last board
        setBoards(prev => prev.filter(b => b.id !== boardId))
        if (activeBoardId === boardId) {
            setActiveBoardId(boards.find(b => b.id !== boardId)?.id || 'default')
        }
        // Also clear localStorage for that board's data
        localStorage.removeItem(`kanban-tasks-${boardId}`)
        localStorage.removeItem(`kanban-columns-${boardId}`)
        localStorage.removeItem(`kanban-columnOrder-${boardId}`)
    }

    const renameBoard = (boardId, newName) => {
        setBoards(prev => prev.map(b =>
            b.id === boardId ? { ...b, name: newName } : b
        ))
    }

    const switchBoard = (boardId) => {
        setActiveBoardId(boardId)
    }

    return (
        <BoardsContext.Provider value={{
            boards,
            activeBoard,
            activeBoardId,
            createBoard,
            deleteBoard,
            renameBoard,
            switchBoard
        }}>
            {children}
        </BoardsContext.Provider>
    )
}

export default BoardsProvider
