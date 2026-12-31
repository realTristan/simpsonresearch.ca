import type { ReactNode } from "react";
import { TeleportLink } from "@/components/teleport-link";

export function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fade-in">
      <TeleportLink />
      <main>{children}</main>
    </div>
  );
}
