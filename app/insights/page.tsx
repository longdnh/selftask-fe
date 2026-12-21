import Insights from "./insights";
import "./insights.css";
export const metadata = { title: "Thống kê · Selftask" };
export default function Page() {
  return (
    <main className="wrap insights">
      <h1>Thống kê</h1>
      <Insights />
    </main>
  );
}
