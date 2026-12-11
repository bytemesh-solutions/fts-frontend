import "./globals.css";

// 404 for requests that never reach a [locale] route (the middleware skips
// paths with a file extension). The root layout only passes children through,
// so this page provides its own document shell.
export default function RootNotFound() {
  return (
    <html lang="vi">
      <body>
        <main style={{ padding: "4rem 1rem", textAlign: "center" }}>
          <h1>404 – Không tìm thấy trang</h1>
          <p>
            <a href="/">Về trang chủ FROM THE STRESS</a>
          </p>
        </main>
      </body>
    </html>
  );
}
