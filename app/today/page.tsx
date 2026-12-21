import Today from "./today";
import "./today.css";
export const metadata = { title: "Hôm nay · Selftask" };
export default function Page() {
  return (
    <main className="wrap daily">
      <h1>Hôm nay</h1>
      <Today />
    </main>
  );
}
