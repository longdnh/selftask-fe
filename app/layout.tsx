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
      <body>{children}</body>
    </html>
  );
}
