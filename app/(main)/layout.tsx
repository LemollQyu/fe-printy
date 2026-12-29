import Navbar from "@/components/homepage/Navbar";
import NavbarFade from "@/components/homepage/NavbarFade";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <NavbarFade>
        <Navbar />
      </NavbarFade>
      {children}
    </>
  );
}
