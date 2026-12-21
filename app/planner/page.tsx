import Planner from "./planner";
import "./planner.css";
export const metadata = { title: "Lịch tháng · Selftask" };
export default function Page() {
  return (
    <main className="wrap planner">
      <h1>Lịch tháng</h1>
      <Planner />
    </main>
  );
}
