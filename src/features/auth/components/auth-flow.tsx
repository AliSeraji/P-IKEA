"use client";

import { useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@/components/common/loader";
import { useAppStore } from "@/store";
import type { SessionUser } from "@/types/user";
import type { AuthStep } from "../types";
import { CreatePinStep } from "./create-pin-step";
import { OtpStep } from "./otp-step";
import { PhoneStep } from "./phone-step";
import { PinLoginStep } from "./pin-login-step";

const HEADINGS: Record<AuthStep["name"], string> = {
  phone: "ورود یا ثبت‌نام",
  otp: "کد تأیید",
  pin: "ورود با رمز",
  create_pin: "ساخت رمز ۶ رقمی",
};

export function AuthFlow({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const setUser = useAppStore((state) => state.setUser);
  const [step, setStep] = useState<AuthStep>({ name: "phone" });
  const [redirecting, setRedirecting] = useState(false);

  // The route stays mounted (hidden) after navigating away; start over when the user comes back.
  useLayoutEffect(
    () => () => {
      setStep({ name: "phone" });
      setRedirecting(false);
    },
    [],
  );

  const onSignedIn = (user: SessionUser) => {
    setUser(user);
    setRedirecting(true);
    router.replace(redirectTo);
    router.refresh();
  };

  const props = { goTo: setStep, onSignedIn };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-center text-[24px]/[32px] font-bold">
        {HEADINGS[step.name]}
      </h1>
      {step.name === "phone" && (
        <PhoneStep key="phone" step={step} {...props} />
      )}
      {step.name === "otp" && (
        <OtpStep key={`otp-${step.intent}`} step={step} {...props} />
      )}
      {step.name === "pin" && <PinLoginStep key="pin" step={step} {...props} />}
      {step.name === "create_pin" && (
        <CreatePinStep key="create-pin" step={step} {...props} />
      )}
      {redirecting && <Loader variant="page" overlay label="در حال ورود…" />}
    </div>
  );
}
