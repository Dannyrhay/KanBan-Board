
import { Board, BoardsProvider } from "./modules/board"
import { ThemeProvider } from "./modules/theme"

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
