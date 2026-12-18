import { describe, expect, it, vi } from "vitest";
import { createIppanelSmsProvider } from "./ippanel-provider";

function provider(response: Response | Error) {
  const fetch = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  return {
    fetch,
    sms: createIppanelSmsProvider({
      apiKey: "key",
      senderNumber: "+983000505",
      patternCode: "efa0jtbqficph9i",
      codeParam: "user_code",
      timeoutMs: 1000,
      fetch: fetch as unknown as typeof globalThis.fetch,
    }),
  };
}

describe("IPPanel provider", () => {
  it("sends the pattern request with the OTP in params.user_code", async () => {
    const { sms, fetch } = provider(Response.json({ meta: { status: true } }));
    expect(await sms.sendOtp("+989121234567", "042137")).toEqual({ ok: true });

    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://edge.ippanel.com/v1/api/send");
    expect(init.headers).toMatchObject({
      Authorization: "key",
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(init.body))).toEqual({
      sending_type: "pattern",
      from_number: "+983000505",
      code: "efa0jtbqficph9i",
      recipients: ["+989121234567"],
      params: { user_code: "042137" },
    });
  });

  it("accepts the documented success response", async () => {
    const { sms } = provider(
      Response.json({
        data: { message_outbox_ids: [1123594208] },
        meta: {
          status: true,
          message: "انجام شد",
          message_parameters: [],
          message_code: "200-1",
        },
      }),
    );
    expect(await sms.sendOtp("+989121234567", "042137")).toEqual({ ok: true });
  });

  it("fails on the documented invalid-token response", async () => {
    const { sms } = provider(
      Response.json(
        {
          data: null,
          meta: {
            status: false,
            message: "اطلاعات وارد شده صحیح نمی باشد",
            message_parameters: [],
            message_code: "400-1",
            errors: {},
          },
        },
        { status: 401 },
      ),
    );
    const result = await sms.sendOtp("+989121234567", "042137");
    expect(result).toMatchObject({ ok: false });
    expect(JSON.stringify(result)).toContain("400-1");
  });

  it("labels a CDN error page as a gateway failure", async () => {
    const { sms } = provider(
      new Response("<!DOCTYPE html><html>502</html>", { status: 502 }),
    );
    const result = await sms.sendOtp("+989121234567", "042137");
    expect(result).toMatchObject({ ok: false });
    expect(JSON.stringify(result)).toContain("gateway");
  });

  it("fails on a 2xx response without a success flag", async () => {
    const { sms } = provider(
      new Response("<html>gateway</html>", { status: 200 }),
    );
    expect((await sms.sendOtp("+989121234567", "042137")).ok).toBe(false);
  });

  it("fails on non-2xx responses", async () => {
    const { sms } = provider(
      Response.json(
        { meta: { status: false, message: "bad" } },
        { status: 401 },
      ),
    );
    const result = await sms.sendOtp("+989121234567", "042137");
    expect(result.ok).toBe(false);
  });

  it("fails on an error payload with status 200", async () => {
    const { sms } = provider(
      Response.json({ meta: { status: false, message_code: "422-1" } }),
    );
    expect((await sms.sendOtp("+989121234567", "042137")).ok).toBe(false);
  });

  it("never puts the code or key in the failure reason", async () => {
    const { sms } = provider(
      Response.json({ meta: { status: false, message: "x" } }, { status: 500 }),
    );
    const result = await sms.sendOtp("+989121234567", "042137");
    expect(JSON.stringify(result)).not.toMatch(/042137|key/);
  });

  it("reports network errors and timeouts as failures", async () => {
    const timeout = Object.assign(new Error("t"), { name: "TimeoutError" });
    expect(await provider(timeout).sms.sendOtp("+989121234567", "1")).toEqual({
      ok: false,
      reason: "timeout",
    });
    expect(
      (await provider(new Error("x")).sms.sendOtp("+989121234567", "1")).ok,
    ).toBe(false);
  });
});
