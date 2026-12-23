export type Platform = "uber" | "99";

export type DailyEntry = {
  id: string;
  user_id?: string;
  entry_date: string;
  /** Vazio quando a pessoa não separou o dia por app, como nos lançamentos antigos. */
  platform?: Platform | null;
  gross_revenue: number;
  kilometers: number;
  /** Vazio quando as horas não foram informadas. */
  worked_minutes?: number | null;
  fuel_efficiency: number;
  fuel_price: number;
  fuel_cost: number;
  net_profit: number;
  created_at: string;
};

export type EntryForm = {
  entryDate: string;
  platform: Platform | "both" | "";
  grossRevenue: string;
  kilometers: string;
  hours: string;
  minutes: string;
  fuelEfficiency: string;
  fuelPrice: string;
};
