
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Readings from "./pages/Readings";
import ReadingHistory from "./pages/ReadingHistory";
import Reports from "./pages/Reports";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Login />} />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/readings"
                    element={
                        <ProtectedRoute>
                            <ReadingHistory />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/readings/add"
                    element={
                        <ProtectedRoute>
                            <Readings />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/readings/edit/:id"
                    element={
                        <ProtectedRoute>
                            <Readings />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute>
                            <Reports />
                        </ProtectedRoute>
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
