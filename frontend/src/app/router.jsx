import ProtectedRoute from "@/app/ProtectedRoute";
import { Login } from "@/features/auth/Login";
import { Register } from "@/features/auth/Register";
import { ChatLayout } from "@/features/chat/components/ChatLayout";
import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <ChatLayout />
      </ProtectedRoute>
    ),
  },
]);
