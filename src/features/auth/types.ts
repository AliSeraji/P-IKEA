import type { OtpIntent } from "@/lib/auth/schemas";
import type { AuthFlowPurpose } from "@/lib/auth/session-types";
import type { SessionUser } from "@/types/user";

export type AuthStep =
  | { name: "phone"; phone?: string }
  | {
      name: "otp";
      phone: string;
      intent: OtpIntent;
      canUsePin: boolean;
      resendAt: number;
      /** Only in demo mode. */
      demoCode?: string;
    }
  /** `phone` prefills the sign-in form; it may be unvalidated user input. */
  | { name: "pin"; phone?: string }
  | { name: "create_pin"; phone: string; purpose: AuthFlowPurpose };

export type AuthStepProps<S extends AuthStep["name"]> = {
  step: Extract<AuthStep, { name: S }>;
  goTo: (step: AuthStep) => void;
  onSignedIn: (user: SessionUser) => void;
};
