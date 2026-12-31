"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldDescription } from "@/components/ui/field";
import { useCountdown } from "@/hooks/use-countdown";
import { toNationalPhone } from "@/lib/auth/phone";
import { otpCodeSchema } from "@/lib/auth/schemas";
import { toPersianDigits } from "@/lib/format";
import { sendOtpAction, verifyOtpAction } from "../actions";
import type { AuthStepProps } from "../types";
import { DigitCodeInput } from "./digit-code-input";
import { FormAlert } from "@/components/common/form-alert";
import { SubmitButton } from "@/components/common/submit-button";
import { TestNotice } from "@/components/common/test-notice";
import { useActionRequest } from "@/hooks/use-action-request";

function formatSeconds(total: number) {
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return toPersianDigits(`${minutes}:${seconds}`);
}

export function OtpStep({ step, goTo, onSignedIn }: AuthStepProps<"otp">) {
  const hintId = useId();
  const [code, setCode] = useState("");
  const verify = useActionRequest();
  const resend = useActionRequest();
  const secondsLeft = useCountdown(step.resendAt);

  const submit = (value: string) => {
    const parsed = otpCodeSchema.safeParse(value);
    if (!parsed.success) {
      verify.setError(parsed.error.issues[0].message);
      return;
    }
    verify.run(
      () =>
        verifyOtpAction({
          phone: step.phone,
          code: parsed.data,
          intent: step.intent,
        }),
      (result) => {
        if (!result.ok) return setCode("");
        if (result.next === "done") onSignedIn(result.user);
        else
          goTo({
            name: "create_pin",
            phone: step.phone,
            purpose: result.purpose,
          });
      },
    );
  };

  const resendCode = () =>
    resend.run(
      () => sendOtpAction({ phone: step.phone }),
      (result) => {
        if (result.ok) {
          setCode("");
          goTo({
            ...step,
            canUsePin: result.canUsePin,
            resendAt: Date.now() + result.resendAfterSeconds * 1000,
            demoCode: result.demoCode,
          });
        }
      },
    );

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        submit(code);
      }}
    >
      <div className="flex flex-col gap-1 text-center">
        <p id={hintId} className="text-[14px]/[20px] text-muted-foreground">
          کد ۶ رقمی ارسال‌شده به{" "}
          <span dir="ltr" className="font-medium text-foreground">
            {toPersianDigits(toNationalPhone(step.phone))}
          </span>{" "}
          را وارد کنید.
        </p>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="self-center"
          onClick={() =>
            goTo({ name: "phone", phone: toNationalPhone(step.phone) })
          }
        >
          ویرایش شماره
        </Button>
      </div>

      {step.demoCode && (
        <TestNotice>
          نسخه آزمایشی است و پیامکی ارسال نمی‌شود. کد شما:{" "}
          <strong dir="ltr">{toPersianDigits(step.demoCode)}</strong>
        </TestNotice>
      )}

      <DigitCodeInput
        value={code}
        onChange={(value) => {
          setCode(value);
          if (verify.error) verify.setError(null);
        }}
        onComplete={submit}
        autoComplete="one-time-code"
        autoFocus
        disabled={verify.pending}
        invalid={Boolean(verify.error)}
        aria-label="کد تأیید ۶ رقمی"
        aria-describedby={hintId}
      />

      <FormAlert message={verify.error ?? resend.error} />

      <SubmitButton pending={verify.pending}>تأیید و ادامه</SubmitButton>

      <div
        className="flex items-center justify-center text-[14px]/[20px]"
        aria-live="polite"
      >
        {secondsLeft > 0 ? (
          <span className="text-muted-foreground">
            ارسال دوباره کد تا {formatSeconds(secondsLeft)}
          </span>
        ) : (
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={resend.pending}
            onClick={resendCode}
          >
            ارسال دوباره کد
          </Button>
        )}
      </div>

      {step.canUsePin && step.intent === "login" ? (
        <div className="flex flex-col gap-2 rounded-[10px] border border-border bg-muted/40 p-3 text-center">
          <FieldDescription>
            اگر کد را دریافت نکردید، می‌توانید با رمز ۶ رقمی خود وارد شوید.
          </FieldDescription>
          <Button
            type="button"
            variant="secondary"
            onClick={() => goTo({ name: "pin", phone: step.phone })}
          >
            ورود با رمز ۶ رقمی
          </Button>
        </div>
      ) : null}
    </form>
  );
}
