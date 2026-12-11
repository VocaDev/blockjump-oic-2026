// T1 (Tringa): everything under /v is public: never login-gated (plan §1).
import type { ReactNode } from "react";
import { VerifyShell } from "@/components/verdict/VerifyShell";

export default function VerifyLayout({ children }: { children: ReactNode }) {
  return <VerifyShell>{children}</VerifyShell>;
}
