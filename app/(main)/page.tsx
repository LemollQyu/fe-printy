import Image from "next/image";
import HeroScroll from "@/components/homepage/HeroScroll";

export default function Home() {
  return (
    <main className="relative isolate">
      {/* Background: diam di layar */}
      <div className="fixed inset-0 -z-10">
        <Image
          src="/images/home/home-bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#0c2f4a]/50" />
      </div>

      <HeroScroll />

      {/* Placeholder, ganti dengan konten asli */}
      <section className="flex h-screen items-center justify-center bg-white text-[#0c2f4a]">
        Section 2
      </section>
      <section className="flex h-screen bg-white items-center justify-center text-white">
        Section 3
      </section>
    </main>
  );
}
