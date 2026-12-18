import type { SmsProvider, SmsSendResult } from "./types";

const ENDPOINT = "https://edge.ippanel.com/v1/api/send";

export type IppanelConfig = {
  apiKey: string;
  senderNumber: string;
  patternCode: string;
  /** The pattern placeholder that receives the code, e.g. `user_code` for `%user_code%`. */
  codeParam: string;
  timeoutMs: number;
  fetch?: typeof fetch;
};

type IppanelResponse = {
  meta?: { status?: boolean; message?: string; message_code?: string };
};

export function createIppanelSmsProvider(config: IppanelConfig): SmsProvider {
  const fetchImpl = config.fetch ?? fetch;

  return {
    name: "ippanel",
    async sendOtp(phone, code): Promise<SmsSendResult> {
      let response: Response;
      try {
        response = await fetchImpl(ENDPOINT, {
          method: "POST",
          headers: {
            Authorization: config.apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sending_type: "pattern",
            from_number: config.senderNumber,
            code: config.patternCode,
            recipients: [phone],
            params: { [config.codeParam]: code },
          }),
          signal: AbortSignal.timeout(config.timeoutMs),
          cache: "no-store",
        });
      } catch (error) {
        const reason =
          error instanceof Error && error.name === "TimeoutError"
            ? "timeout"
            : "network error";
        return { ok: false, reason };
      }

      const body = (await response
        .json()
        .catch(() => null)) as IppanelResponse | null;
      const meta = body?.meta;
      // Per the Edge docs, success is `meta.status: true`; errors carry `meta.status: false`.
      if (!response.ok || meta?.status !== true) {
        return {
          ok: false,
          reason: body
            ? `HTTP ${response.status}${meta?.message_code ? ` code=${meta.message_code}` : ""}${meta?.message ? ` message=${meta.message}` : ""}`
            : `HTTP ${response.status} (not an IPPanel API reply: gateway/CDN error page, IPPanel unreachable)`,
        };
      }
      return { ok: true };
    },
  };
}
