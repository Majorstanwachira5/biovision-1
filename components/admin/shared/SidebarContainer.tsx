// components/admin/shared/SidebarContainer.tsx
import { SidebarShell } from "./SidebarShell";

export function SidebarContainer({ children }: { children: React.ReactNode }) {
  return (
    <SidebarShell>
      {children}
    </SidebarShell>
  );
}
