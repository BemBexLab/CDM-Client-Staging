import React from "react";
import { MdCheckCircle, MdError } from "react-icons/md";

type ToastProps = {
  show: boolean;
  type?: "success" | "error";
  message: string;
  onClose: () => void;
};

const Toast: React.FC<ToastProps> = ({ show, type = "success", message, onClose }) => {
  if (!show) return null;

  return (
    <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-[9999]">
      <div
        className={`flex items-center px-4 py-3 rounded shadow-lg min-w-[320px] border
          ${type === "success"
            ? "bg-green-100 border-green-400 text-green-900"
            : "bg-red-100 border-red-400 text-red-900"}`}
      >
        {type === "success" ? (
          <MdCheckCircle className="text-green-600 text-2xl mr-2" />
        ) : (
          <MdError className="text-red-600 text-2xl mr-2" />
        )}
        <span className="flex-1">{message}</span>
        <button onClick={onClose} className="ml-2 text-2xl font-bold focus:outline-none">×</button>
      </div>
    </div>
  );
};

export default Toast;
