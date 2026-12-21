# Selftask frontend

Tài liệu chung nằm ở `../selftask-be/docs/README.md` khi hai repo được đặt cạnh nhau. Mở mục lục để tìm quy tắc, tiêu chí nghiệm thu và lịch sử của tính năng đang làm.

Dùng Node.js và pnpm (đã thử với Node 26.15.0 và pnpm 12.30.1). Chạy `pnpm install --frozen-lockfile`, sau đó `pnpm run dev` để mở web ở [localhost:3000](http://localhost:3000). `pnpm run check` chạy ESLint và kiểm tra kiểu, bao gồm kiểu route do Next.js tạo, sau đó chạy test thống kê tại `test/insights.test.mjs` bằng Node có hỗ trợ TypeScript trực tiếp. Dùng `pnpm run build` để kiểm tra bản production.

Trang chủ gọi `/api/categories`, `/api/goals` và các đường dẫn con cho chỉnh sửa, lưu trữ và lịch sử kết quả qua rewrite về `http://127.0.0.1:3001`. Từ workspace chạy `make dev` để áp dụng migration và mở cả hai app cùng database. Có thể thay địa chỉ backend qua `API_ORIGIN` trước khi chạy dev hoặc build.

Các trang `/today`, `/planner` và `/insights` dùng chung lịch tháng qua `/api/activities`. Xem hướng dẫn bản local ở `../selftask-be/docs/release.md`.

Mở repo này trong Codex cho việc riêng frontend và xem [hướng dẫn cho agent](AGENTS.md). Nếu cần cả API, đặt `selftask-be/` cạnh `selftask-fe/`, làm theo phần thiết lập workspace trong `../selftask-be/README.md` và mở thư mục cha. API local dùng cổng 3001.

## Tài liệu Next.js đi kèm

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
