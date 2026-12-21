import Image from "next/image";
import { GoalBoard } from "./goal-board";

export default function Home() {
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <Image src="/selftask.svg" width={36} height={36} alt="" />
            Selftask
          </div>
          <div className="personal">Không gian cá nhân</div>
        </div>
      </header>
      <main className="wrap">
        <h1>Mục tiêu của mình</h1>
        <GoalBoard />
      </main>
    </>
  );
}
