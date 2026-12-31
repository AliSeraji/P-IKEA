"use client";

import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { normalizeIranMobile, toNationalPhone } from "@/lib/auth/phone";
import { pinLoginSchema, type OtpIntent } from "@/lib/auth/schemas";
import { loginWithPinAction, sendOtpAction } from "../actions";
import type { AuthStepProps } from "../types";
import { DigitCodeInput } from "./digit-code-input";
import { FormAlert } from "@/components/common/form-alert";
import { PhoneField } from "./phone-field";
import { SubmitButton } from "@/components/common/submit-button";
import { useActionRequest } from "@/hooks/use-action-request";

type PinLoginForm = z.input<typeof pinLoginSchema>;

function prefillPhone(raw: string | undefined) {
  const normalized = raw ? normalizeIranMobile(raw) : null;
  return {
    phone: normalized ? toNationalPhone(normalized) : (raw ?? ""),
    valid: Boolean(normalized),
  };
}

export function PinLoginStep({ step, goTo, onSignedIn }: AuthStepProps<"pin">) {
  const pinId = useId();
  const login = useActionRequest();
  const otp = useActionRequest();
  const prefill = prefillPhone(step.phone);

  const form = useForm<PinLoginForm, unknown, z.output<typeof pinLoginSchema>>({
    resolver: zodResolver(pinLoginSchema),
    defaultValues: { phone: prefill.phone, pin: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(({ phone, pin }) =>
    login.run(
      () => loginWithPinAction({ phone, pin }),
      (result) =>
        result.ok ? onSignedIn(result.user) : form.setValue("pin", ""),
    ),
  );

  const requestOtp = async (intent: OtpIntent) => {
    const raw = form.getValues("phone").trim();
    if (!raw && intent === "login") return goTo({ name: "phone" });
    if (!(await form.trigger("phone"))) return;
    otp.run(
      () => sendOtpAction({ phone: raw }),
      (result) => {
        if (result.ok) {
          goTo({
            name: "otp",
            phone: result.phone,
            intent,
            canUsePin: intent === "login" && result.canUsePin,
            resendAt: Date.now() + result.resendAfterSeconds * 1000,
            demoCode: result.demoCode,
          });
        }
      },
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <PhoneField
        registration={form.register("phone", {
          onChange: () => login.error && login.setError(null),
        })}
        error={errors.phone?.message}
        autoFocus={!prefill.valid}
      />

      <Field
        data-invalid={Boolean(errors.pin) || undefined}
        className="items-center"
      >
        <FieldLabel htmlFor={pinId}>رمز ۶ رقمی</FieldLabel>
        <Controller
          control={form.control}
          name="pin"
          render={({ field }) => (
            <DigitCodeInput
              id={pinId}
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                if (login.error) login.setError(null);
              }}
              onComplete={() => void onSubmit()}
              masked
              autoComplete="current-password"
              autoFocus={prefill.valid}
              disabled={login.pending}
              invalid={Boolean(errors.pin || login.error)}
            />
          )}
        />
        <FieldError>{errors.pin?.message}</FieldError>
      </Field>

      <FormAlert message={login.error ?? otp.error} />

      <SubmitButton pending={login.pending}>ورود</SubmitButton>

      <div className="flex flex-wrap items-center justify-center gap-x-4 text-[14px]/[20px]">
        <Button
          type="button"
          variant="link"
          size="sm"
          disabled={otp.pending}
          onClick={() => void requestOtp("reset_pin")}
        >
          رمز را فراموش کرده‌ام
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          disabled={otp.pending}
          onClick={() => void requestOtp("login")}
        >
          ورود یا ثبت‌نام با کد پیامکی
        </Button>
      </div>
    </form>
  );
}
