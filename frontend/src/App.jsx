import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Registration";
import AuthPage from "./pages/Login";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<AuthPage />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
