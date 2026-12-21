export type Category = { id: string; name: string };
export type Goal = {
  id: string;
  name: string;
  categoryId: string | null;
  targetSessions: number | null;
  currentValue: number | null;
  targetValue: number | null;
  unit: string | null;
  deadline: string | null;
};

export async function load<T>(path: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(path, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Không tải được dữ liệu");
  return response.json();
}

export type Measurement = { id: string; measuredAt: string; value: number };

export function formatValue(n: number, unit: string | null) {
  return [
    new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 12 }).format(n),
    unit,
  ]
    .filter(Boolean)
    .join(" ");
}

export async function save<T>(
  path: string,
  method: "POST" | "PATCH",
  body: object,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!response?.ok) {
    switch (response?.status) {
      case 400:
        throw new Error("Kiểm tra lại các thông tin đã nhập.");
      case 404:
        throw new Error("Không tìm thấy mục tiêu. Hãy tải lại trang.");
      case 409:
        throw new Error("Dữ liệu đã thay đổi hoặc bị khóa. Hãy tải lại trang.");
      default:
        throw new Error("Chưa thể xác nhận lưu. Kiểm tra kết nối rồi thử lại.");
    }
  }
  return response.json();
}
