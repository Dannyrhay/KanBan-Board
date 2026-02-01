
import Board from "./components/Board"
import { ThemeProvider } from "./context/ThemeContext"
import { BoardsProvider } from "./context/BoardsContext"

function App() {
  return (
    <ThemeProvider>
      <BoardsProvider>
        <div className="h-screen w-full overflow-hidden text-white">
          <Board />
        </div>
      </BoardsProvider>
    </ThemeProvider>
  )
}

export default App
