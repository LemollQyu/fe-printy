import UserHeader from "@/components/admin/UserHeader";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#ecf1eb]">
      {/* justify-end = UserHeader nempel di kanan atas */}
      <header className="flex items-center justify-end">
        <UserHeader />
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
