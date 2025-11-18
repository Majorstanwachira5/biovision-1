import { useToast } from "@/components/admin/ui/use-toast";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/admin/ui/toast";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, message, action, type, ...props }) {
        return (
          <Toast
            key={id}
            variant={type === "error" ? "destructive" : "default"}
            {...props}
          >
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {message && (
                <ToastDescription>{message}</ToastDescription>
              )}
            </div>
            {action && (
              <ToastAction onClick={action.onClick} altText={action.label}>{action.label}</ToastAction>
            )}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
