export const dynamic = "force-dynamic";
export default function Home() {
  return (
    <div className="flex h-screen items-center justify-center">
      <a
        href="/login"
        className="px-6 py-3 bg-black text-white rounded-xl"
      >
        Enter Dashboard
      </a>
    </div>
  );
}
