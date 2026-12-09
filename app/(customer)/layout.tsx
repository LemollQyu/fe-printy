export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gray-900 px-6 py-4 text-white">
        <h1 className="text-lg font-semibold">Panel Customer</h1>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
