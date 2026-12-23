import { describe, expect, it } from "vitest";
import { compareWithPreviousMonth, parseDecimal, summarize, totalsByDay, totalsByPlatform } from "./calculations";
import { formFromEntry, previewEntry, validateEntry } from "./entry-form";
import { formatDuration, shiftMonth } from "./format";
import type { DailyEntry, EntryForm } from "./types";

const form: EntryForm = {
  entryDate: "2026-12-23",
  platform: "uber",
  uberRevenue: "",
  otherRevenue: "",
  hours: "8",
  minutes: "30",
  grossRevenue: "350,00",
  kilometers: "180",
  fuelEfficiency: "10",
  fuelPrice: "5,89",
};

const entry = (date: string, gross: number, fuel: number): DailyEntry => ({
  id: `${date}-${gross}`,
  entry_date: date,
  gross_revenue: gross,
  kilometers: 100,
  fuel_efficiency: 10,
  fuel_price: 6,
  fuel_cost: fuel,
  net_profit: gross - fuel,
  created_at: `${date}T12:00:00Z`,
});

describe("parseDecimal", () => {
  it.each([
    ["350,50", 350.5],
    ["350.50", 350.5],
    ["1.250,50", 1250.5],
    ["R$ 1.250,50", 1250.5],
    ["1.250.000", 1250000],
    ["5.899", 5.899],
    ["0", 0],
  ])("lê %s", (text, expected) => expect(parseDecimal(text)).toBe(expected));

  it("trata o ponto como milhar quando o campo é de dinheiro ou km", () => {
    expect(parseDecimal("1.250", { grouping: true })).toBe(1250);
    expect(parseDecimal("0.500", { grouping: true })).toBe(0.5);
  });

  it.each(["", "abc", "12a", "-5", "1,2,3", "1.25,50", ",", "."])("recusa %j", (text) =>
    expect(parseDecimal(text)).toBeNull(),
  );
});

describe("lançamento", () => {
  it("calcula o exemplo do README", () => {
    expect(previewEntry(form)).toEqual({ fuel: 106.02, profit: 243.98, liters: 18 });
  });

  it("não salva texto inválido como zero", () => {
    expect(validateEntry({ ...form, grossRevenue: "35o" })).toEqual({
      errors: { grossRevenue: expect.any(String) },
    });
  });

  it("aceita um dia sem faturamento, mas não sem km", () => {
    expect(validateEntry({ ...form, grossRevenue: "0" })).toHaveProperty("values");
    expect(validateEntry({ ...form, kilometers: "0" })).toHaveProperty("errors.kilometers");
  });
});

describe("resumo", () => {
  const entries = [entry("2026-12-02", 200, 60), entry("2026-12-01", 100, 60), entry("2026-12-02", 50, 60)];

  it("conta datas, e não lançamentos, como dias trabalhados", () => {
    expect(summarize(entries)).toMatchObject({ gross: 350, fuel: 180, profit: 170, kilometers: 300, days: 2 });
  });

  it("soma os lançamentos da mesma data", () => {
    expect(totalsByDay(entries).map(({ date, profit }) => [date, profit])).toEqual([
      ["2026-12-01", 40],
      ["2026-12-02", 130],
    ]);
  });
});

it("vira o ano ao trocar de mês", () => {
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2026-01", -1)).toBe("2025-12");
});

describe("app e horas", () => {
  const saved = (overrides: Partial<EntryForm>) => {
    const result = validateEntry({ ...form, ...overrides });
    return "values" in result ? result.values : result.errors;
  };

  it("grava o app e o tempo em minutos", () => {
    expect(saved({})).toMatchObject({ platform: "uber", worked_minutes: 510 });
    expect(saved({ hours: "", minutes: "" })).toMatchObject({ worked_minutes: null });
    expect(saved({ hours: "", minutes: "45" })).toMatchObject({ worked_minutes: 45 });
  });

  it("recusa app vazio e tempo impossível", () => {
    expect(saved({ platform: "" })).toHaveProperty("platform", expect.any(String));
    for (const [hours, minutes] of [["25", ""], ["8", "60"], ["0", "0"], ["oi", ""]]) {
      expect(saved({ hours, minutes })).toEqual({ hours: expect.any(String) });
    }
  });

  it("reabre o lançamento com os mesmos valores", () => {
    const values = saved({ fuelPrice: "5,899" }) as Omit<DailyEntry, "id" | "created_at">;
    const result = validateEntry(formFromEntry({ ...values, id: "1", created_at: "" }));
    expect(result).toEqual({ values });
  });

  it("calcula o lucro por hora só com os lançamentos que têm horas", () => {
    const entries = [{ ...entry("2026-12-01", 260, 60), worked_minutes: 480 }, entry("2026-12-02", 900, 60)];
    expect(summarize(entries).profitPerHour).toBe(25);
    expect(summarize([entries[1]]).profitPerHour).toBeNull();
  });

  it("soma os dois apps com um só km", () => {
    const both = { platform: "both", grossRevenue: "", uberRevenue: "200", otherRevenue: "150,50" } as const;
    const values = saved(both);
    expect(values).toMatchObject({ platform: null, gross_revenue: 350.5, uber_revenue: 200, net_profit: 244.48 });
    expect(saved({ ...both, otherRevenue: "" })).toEqual({ otherRevenue: expect.any(String) });

    const reopened = formFromEntry({ ...(values as DailyEntry), id: "1", created_at: "" });
    expect(reopened).toMatchObject({ platform: "both", uberRevenue: "200,00", otherRevenue: "150,50" });
    expect(validateEntry(reopened)).toEqual({ values });
  });

  it("deixa corrigir um lançamento antigo sem escolher o app", () => {
    const old = entry("2026-10-07", 300, 60);
    expect(validateEntry(formFromEntry(old), old)).toHaveProperty("values.platform", null);
    expect(validateEntry(formFromEntry(old))).toHaveProperty("errors.platform");
  });

  it("reparte o dia com os dois apps sem inventar km de cada um", () => {
    const shared = { ...entry("2026-12-01", 300, 60), uber_revenue: 200 };
    expect(totalsByPlatform([shared])).toEqual([
      { platform: "uber", gross: 200, profit: 160, profitPerKm: null, profitPerHour: null },
      { platform: "99", gross: 100, profit: 80, profitPerKm: null, profitPerHour: null },
    ]);
    const uberOnly = { ...entry("2026-12-02", 260, 60), platform: "uber" as const };
    expect(totalsByPlatform([shared, uberOnly])[0]).toMatchObject({ gross: 460, profit: 360, profitPerKm: 2 });
  });

  it("separa os totais por app", () => {
    const entries = [
      { ...entry("2026-12-01", 260, 60), platform: "uber" as const },
      { ...entry("2026-12-01", 160, 60), platform: "99" as const },
      entry("2026-11-01", 100, 60),
    ];
    expect(totalsByPlatform(entries).map((group) => [group.platform, group.profitPerKm])).toEqual([
      ["uber", 2],
      ["99", 1],
      [null, 0.4],
    ]);
  });

  it("escreve a duração", () => {
    expect([480, 510, 485].map(formatDuration)).toEqual(["8h", "8h30", "8h05"]);
  });
});

describe("comparação com o mês anterior", () => {
  const entries = [entry("2026-11-05", 160, 60), entry("2026-11-28", 560, 60), entry("2026-12-03", 210, 60)];

  it("compara o mês em andamento só até o mesmo dia", () => {
    expect(compareWithPreviousMonth(entries, "2026-12", "2026-12-23")).toEqual({
      previous: "2026-11",
      untilDay: 23,
      difference: 50,
    });
  });

  it("compara meses encerrados por inteiro", () => {
    expect(compareWithPreviousMonth(entries, "2026-12", "2027-01-10")).toMatchObject({ untilDay: null, difference: -450 });
  });

  it("não compara sem dados no mês anterior", () => {
    expect(compareWithPreviousMonth(entries, "2026-11", "2026-12-23")).toBeNull();
  });
});
