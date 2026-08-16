"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "#1f2937",
          color: "#fff",
          fontSize: "0.9rem",
        },
        success: { iconTheme: { primary: "#8a63ff", secondary: "#fff" } },
      }}
    />
  );
}
