import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/solid";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  message,
  type,
  onClose,
  duration = 5000,
}: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const config = {
    success: {
      icon: CheckCircleIcon,
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-800",
      iconColor: "text-green-600",
    },
    error: {
      icon: ExclamationCircleIcon,
      bg: "bg-red-50",
      border: "border-red-200",
      text: "text-red-800",
      iconColor: "text-red-600",
    },
    info: {
      icon: InformationCircleIcon,
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-800",
      iconColor: "text-blue-600",
    },
  };

  const {
    icon: Icon,
    bg,
    border,
    text,
    iconColor,
  } = config[type];

  return (
    <div
      className={`
        fixed bottom-4 right-4 z-[100] max-w-md
        transition-all duration-300 transform
        ${isVisible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}
      `}
    >
      <div
        className={`${bg} ${border} border rounded-lg shadow-lg p-4 flex items-start gap-3`}
      >
        <Icon
          className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`}
        />
        <p className={`${text} flex-1 text-sm`}>{message}</p>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className={`${text} hover:opacity-70 transition-opacity`}
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}