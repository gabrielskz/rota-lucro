export type Platform = "uber" | "99";

export type DailyEntry = {
  id: string;
  user_id?: string;
  entry_date: string;
  /** Vazio nos dias com os dois apps e nos lançamentos antigos, que não separavam. */
  platform?: Platform | null;
  /** Total do dia. */
  gross_revenue: number;
  /** Parte da Uber num dia com os dois apps; o restante de gross_revenue é da 99. */
  uber_revenue?: number | null;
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
  /** Usados no lugar de grossRevenue quando platform é "both". */
  uberRevenue: string;
  otherRevenue: string;
  kilometers: string;
  hours: string;
  minutes: string;
  fuelEfficiency: string;
  fuelPrice: string;
};
