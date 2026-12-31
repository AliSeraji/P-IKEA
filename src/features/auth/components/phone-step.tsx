"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { sendOtpSchema } from "@/lib/auth/schemas";
import { sendOtpAction } from "../actions";
import type { AuthStepProps } from "../types";
import { FormAlert } from "@/components/common/form-alert";
import { PhoneField } from "./phone-field";
import { SubmitButton } from "@/components/common/submit-button";
import { useActionRequest } from "@/hooks/use-action-request";

type PhoneForm = z.input<typeof sendOtpSchema>;

export function PhoneStep({ step, goTo }: AuthStepProps<"phone">) {
  const { pending, error, run } = useActionRequest();
  const [pinFallbackPhone, setPinFallbackPhone] = useState<string | null>(null);

  const form = useForm<PhoneForm, unknown, z.output<typeof sendOtpSchema>>({
    resolver: zodResolver(sendOtpSchema),
    defaultValues: { phone: step.phone ?? "" },
  });
  const phoneError = form.formState.errors.phone;

  const onSubmit = form.handleSubmit(({ phone }) => {
    setPinFallbackPhone(null);
    run(
      () => sendOtpAction({ phone }),
      (result) => {
        if (result.ok) {
          goTo({
            name: "otp",
            phone: result.phone,
            intent: "login",
            canUsePin: result.canUsePin,
            resendAt: Date.now() + result.resendAfterSeconds * 1000,
            demoCode: result.demoCode,
          });
        } else if ("canUsePin" in result && result.canUsePin) {
          setPinFallbackPhone(phone);
        }
      },
    );
  });

  // Sign-in mode has its own phone field, so the current text is only a prefill.
  const usePin = () => goTo({ name: "pin", phone: form.getValues("phone") });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <PhoneField
        registration={form.register("phone")}
        error={phoneError?.message}
        description="کد تأیید به این شماره پیامک می‌شود."
        autoFocus
      />

      <FormAlert message={error} />

      <SubmitButton pending={pending}>دریافت کد تأیید</SubmitButton>

      {pinFallbackPhone ? (
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="h-[44px]"
          onClick={usePin}
        >
          ورود با رمز ۶ رقمی
        </Button>
      ) : (
        <Button
          type="button"
          variant="link"
          className="self-center"
          onClick={usePin}
        >
          حساب دارید؟ ورود با رمز ۶ رقمی
        </Button>
      )}
    </form>
  );
}
