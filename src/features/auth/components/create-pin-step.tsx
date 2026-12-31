"use client";

import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createPinSchema } from "@/lib/auth/schemas";
import { completePinSetupAction } from "../actions";
import type { AuthStepProps } from "../types";
import { DigitCodeInput } from "./digit-code-input";
import { FormAlert } from "@/components/common/form-alert";
import { SubmitButton } from "@/components/common/submit-button";
import { useActionRequest } from "@/hooks/use-action-request";

type CreatePinForm = z.input<typeof createPinSchema>;

const COPY = {
  signup: {
    intro: "شماره شما تأیید شد. برای ورودهای بعدی یک رمز ۶ رقمی بسازید.",
    submit: "ساخت حساب",
  },
  set_pin: {
    intro: "شماره شما تأیید شد. برای حساب خود یک رمز ۶ رقمی بسازید.",
    submit: "ذخیره رمز و ورود",
  },
  reset_pin: {
    intro: "شماره شما تأیید شد. رمز ۶ رقمی جدید را وارد کنید.",
    submit: "ذخیره رمز جدید و ورود",
  },
} as const;

export function CreatePinStep({
  step,
  goTo,
  onSignedIn,
}: AuthStepProps<"create_pin">) {
  const ids = { pin: useId(), confirm: useId(), first: useId(), last: useId() };
  const { pending, error, run } = useActionRequest();
  const askName = step.purpose === "signup";

  const form = useForm<
    CreatePinForm,
    unknown,
    z.output<typeof createPinSchema>
  >({
    resolver: zodResolver(createPinSchema),
    defaultValues: { pin: "", confirmPin: "", firstName: "", lastName: "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    run(
      () =>
        completePinSetupAction({
          pin: values.pin,
          confirmPin: values.confirmPin,
          firstName: values.firstName ?? undefined,
          lastName: values.lastName ?? undefined,
        }),
      (result) => {
        if (result.ok) onSignedIn(result.user);
        else if ("restart" in result && result.restart) goTo({ name: "phone" });
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <p className="text-center text-[14px]/[20px] text-muted-foreground">
        {COPY[step.purpose].intro}
      </p>

      <input
        type="text"
        name="username"
        autoComplete="username"
        value={step.phone}
        readOnly
        hidden
      />

      <FieldGroup>
        <Field
          data-invalid={Boolean(errors.pin) || undefined}
          className="items-center"
        >
          <FieldLabel htmlFor={ids.pin}>رمز ۶ رقمی</FieldLabel>
          <Controller
            control={form.control}
            name="pin"
            render={({ field }) => (
              <DigitCodeInput
                id={ids.pin}
                value={field.value}
                onChange={field.onChange}
                masked
                autoComplete="new-password"
                autoFocus
                invalid={Boolean(errors.pin)}
              />
            )}
          />
          {errors.pin ? (
            <FieldError>{errors.pin.message}</FieldError>
          ) : (
            <FieldDescription className="text-center">
              از ارقام تکراری یا پشت سر هم (مثل ۱۱۱۱۱۱ یا ۱۲۳۴۵۶) استفاده نکنید.
            </FieldDescription>
          )}
        </Field>

        <Field
          data-invalid={Boolean(errors.confirmPin) || undefined}
          className="items-center"
        >
          <FieldLabel htmlFor={ids.confirm}>تکرار رمز</FieldLabel>
          <Controller
            control={form.control}
            name="confirmPin"
            render={({ field }) => (
              <DigitCodeInput
                id={ids.confirm}
                value={field.value}
                onChange={field.onChange}
                masked
                autoComplete="new-password"
                invalid={Boolean(errors.confirmPin)}
              />
            )}
          />
          <FieldError>{errors.confirmPin?.message}</FieldError>
        </Field>

        {askName ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.firstName) || undefined}>
              <FieldLabel htmlFor={ids.first}>نام (اختیاری)</FieldLabel>
              <Input
                id={ids.first}
                autoComplete="given-name"
                className="h-[40px]"
                {...form.register("firstName")}
              />
              <FieldError>{errors.firstName?.message}</FieldError>
            </Field>
            <Field data-invalid={Boolean(errors.lastName) || undefined}>
              <FieldLabel htmlFor={ids.last}>نام خانوادگی (اختیاری)</FieldLabel>
              <Input
                id={ids.last}
                autoComplete="family-name"
                className="h-[40px]"
                {...form.register("lastName")}
              />
              <FieldError>{errors.lastName?.message}</FieldError>
            </Field>
          </div>
        ) : null}
      </FieldGroup>

      <FormAlert message={error} />

      <SubmitButton pending={pending}>{COPY[step.purpose].submit}</SubmitButton>
    </form>
  );
}
