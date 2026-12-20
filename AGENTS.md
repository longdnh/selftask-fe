# Selftask frontend

- Nếu có repo backend bên cạnh, mở `../selftask-be/docs/README.md`, chọn tính năng liên quan rồi đối chiếu đúng route, component và API. Tra `implementation-history.md` trong cùng thư mục khi cần. Khi thay đổi hành vi, cập nhật tài liệu, trạng thái và lịch sử nếu phạm vi cho phép. Nếu chỉ làm trong repo frontend, ghi rõ thay đổi và kiểm chứng để đồng bộ tài liệu chung.
- Repo này chứa giao diện Next.js App Router, React và Tailwind CSS. API nằm ở `../selftask-be` nếu đã clone cùng workspace. Kiểm tra `git status --short` trước khi sửa và giữ nguyên thay đổi của người dùng.
- Dùng pnpm với `pnpm-lock.yaml`. Chạy `pnpm run dev` tại cổng 3000. Backend local chạy trên cổng 3001 theo quy ước workspace.
- Bắt đầu từ route trong `app/`, layout chung ở `app/layout.tsx`, màu và theme ở `app/globals.css`. Giữ component riêng của route gần nơi dùng. Dùng Server Components mặc định, giới hạn `"use client"` ở phần cần tương tác hoặc API trình duyệt.
- Khi gọi API, kiểm tra controller và test HTTP trong `../selftask-be/test/` nếu có. Xác nhận phương thức, đường dẫn, dữ liệu, trạng thái lỗi và cách làm mới dữ liệu sau khi ghi. Nếu thiếu contract, nêu giả định rõ ràng. Không đưa bí mật vào Client Components hoặc biến `NEXT_PUBLIC_*`.
- Với thay đổi UI, thử luồng chính ở màn hình hẹp và rộng, thao tác bàn phím, trạng thái đang tải, rỗng và lỗi khi phù hợp. Nếu chưa thử được trên trình duyệt, ghi rõ phần còn thiếu.
- Chạy `pnpm run check` (ESLint, tạo kiểu route và TypeScript). Chạy thêm `pnpm run build` khi đổi route, ranh giới server/client, cấu hình hoặc dependency. Hiện chưa có bộ test UI tự động.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
