import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mục tiêu · Selftask",
  description: "Quản lý mục tiêu học tập, thể thao và dự án cá nhân.",
  icons: { icon: "/selftask.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>
        <header>
          <div className="wrap bar">
            <div className="brand">
              <Image src="/selftask.svg" width={36} height={36} alt="" />
              Selftask
            </div>
            <nav className="site-nav">
              <Link href="/">Mục tiêu</Link>
              <Link href="/today">Hôm nay</Link>
              <Link href="/planner">Lịch tháng</Link>
              <Link href="/insights">Thống kê</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
