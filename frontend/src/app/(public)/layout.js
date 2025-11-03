// Anda bisa menggunakan div jika perlu membungkusnya untuk styling
// Tapi jika tidak, React Fragment (<>...</>) adalah yang paling bersih.
export default function PublicLayout({ children }) {
  return <>{children}</>;
}