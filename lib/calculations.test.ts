import { describe, expect, it } from "vitest";
import { parseDecimal, summarize, totalsByDay } from "./calculations";
import { previewEntry, validateEntry } from "./entry-form";
import { shiftMonth } from "./format";
import type { DailyEntry } from "./types";

const form = {
  entryDate: "2026-12-23",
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
    expect(summarize(entries)).toEqual({ gross: 350, fuel: 180, profit: 170, kilometers: 300, days: 2 });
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
