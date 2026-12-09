import { checkEmailDomain, type DnsResolver } from "@/lib/contact/email-domain";

const notFound = (code = "ENOTFOUND") => Promise.reject(Object.assign(new Error(code), { code }));

function resolver(overrides: Partial<DnsResolver>): DnsResolver {
  return {
    resolveMx: () => notFound("ENODATA"),
    resolve4: () => notFound("ENODATA"),
    resolve6: () => notFound("ENODATA"),
    ...overrides,
  };
}

describe("checkEmailDomain", () => {
  it("accepts a domain with mail servers (MX)", async () => {
    const r = resolver({ resolveMx: async () => [{ exchange: "mx1.example.net", priority: 10 }] });
    expect(await checkEmailDomain("thandi@company.co.za", { resolver: r })).toBe("ok");
  });

  it("looks up the domain part, lower-cased", async () => {
    const resolveMx = jest.fn(async () => [{ exchange: "mx.example.net", priority: 10 }]);
    await checkEmailDomain("Thandi@Company.CO.ZA", { resolver: resolver({ resolveMx }) });
    expect(resolveMx).toHaveBeenCalledWith("company.co.za");
  });

  it("rejects a domain that doesn't exist (typos like gmail.con)", async () => {
    const r = resolver({
      resolveMx: () => notFound(),
      resolve4: () => notFound(),
      resolve6: () => notFound(),
    });
    expect(await checkEmailDomain("thandi@gmail.con", { resolver: r })).toBe("no_mail");
  });

  it("rejects a domain that publishes a null MX (accepts no mail)", async () => {
    const r = resolver({ resolveMx: async () => [{ exchange: "", priority: 0 }] });
    expect(await checkEmailDomain("someone@example.com", { resolver: r })).toBe("no_mail");
  });

  it("accepts a domain without MX that has an address record (implicit MX)", async () => {
    const r = resolver({ resolve4: async () => ["203.0.113.10"] });
    expect(await checkEmailDomain("hi@small-business.co.za", { resolver: r })).toBe("ok");
  });

  it("rejects a domain with no MX and no address records", async () => {
    expect(await checkEmailDomain("hi@parked.example", { resolver: resolver({}) })).toBe("no_mail");
  });

  it("fails open (unknown) when DNS errors, so real enquiries aren't lost", async () => {
    const r = resolver({ resolveMx: () => notFound("ESERVFAIL") });
    expect(await checkEmailDomain("hi@company.co.za", { resolver: r })).toBe("unknown");

    const fallbackFails = resolver({ resolve4: () => notFound("ECONNREFUSED") });
    expect(await checkEmailDomain("hi@company.co.za", { resolver: fallbackFails })).toBe("unknown");
  });

  it("fails open when DNS is too slow", async () => {
    const r = resolver({ resolveMx: () => new Promise(() => {}) });
    expect(await checkEmailDomain("hi@company.co.za", { resolver: r, timeoutMs: 20 })).toBe("unknown");
  });

  it("rejects input without a usable domain", async () => {
    expect(await checkEmailDomain("no-domain", { resolver: resolver({}) })).toBe("no_mail");
    expect(await checkEmailDomain("a@localhost", { resolver: resolver({}) })).toBe("no_mail");
  });
});
