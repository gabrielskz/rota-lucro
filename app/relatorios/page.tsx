import type { Metadata } from "next";
import { ReportsScreen } from "@/components/reports-screen";

export const metadata: Metadata = {
  title: "Relatórios mensais | Rota Lucro",
  description: "Consulte seus ganhos, despesas e lucro por mês.",
};

export default function ReportsPage() {
  return <ReportsScreen />;
}
