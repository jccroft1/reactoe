// Pages
import { GamePage } from "./game/GamePage";
import { HostPage } from "./multiplayer/HostPage";
import { GuestPage } from "./multiplayer/GuestPage";

// React
import { createRoot } from "react-dom/client";
import {
    BrowserRouter,
    Routes,
    Route,
    useNavigate
} from "react-router-dom";

// Styling 
import "./style.css";

function WelcomePage() {
    const navigate = useNavigate();

    return (
        <main className="panel">
            <h1>Welcome to Tic Tac Toe!</h1>
            <p>Ready to play?</p>

            <button
                type="button"
                className="button"
                onClick={() => navigate("/game")}
            >
                New Game
            </button>

            <button
                type="button"
                className="button"
                onClick={() => navigate("/host")}
            >
                Host local game
            </button>
        </main>
    );
}


function App() {
    return (
        <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/host" element={<HostPage />} />
            <Route path="/join/:sessionId" element={<GuestPage />} />
        </Routes>
    );
}

const root = document.getElementById("root");

if (root) {
    createRoot(root).render(
        <BrowserRouter>
            <App />
        </BrowserRouter>
    );
}