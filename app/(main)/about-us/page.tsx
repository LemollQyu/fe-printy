import Image from "next/image";

const values = [
  {
    title: "Nilai pertama",
    text: "Jelaskan singkat apa yang kalian pegang saat bekerja.",
  },
  {
    title: "Nilai kedua",
    text: "Ceritakan apa yang membedakan kalian dari yang lain.",
  },
  {
    title: "Nilai ketiga",
    text: "Tulis apa yang bisa diharapkan pengunjung dari kalian.",
  },
];

export default function AboutUs() {
  return (
    <main className="bg-white text-[#0c2f4a]">
      <header className="relative flex min-h-[60vh] items-end">
        <Image
          src="/images/home/home-bg.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#0c2f4a]/60" />
        <div className="relative mx-auto w-full max-w-5xl px-6 pb-14 pt-32 text-white">
          <h1 className="text-4xl font-bold md:text-6xl">Tentang kami</h1>
          <p className="mt-4 max-w-xl text-lg">
            Satu atau dua kalimat tentang siapa kalian dan apa yang kalian
            kerjakan.
          </p>
        </div>
      </header>

      <section className="mx-auto grid max-w-5xl gap-8 px-6 py-20 md:grid-cols-[1fr_2fr]">
        <h2 className="text-2xl font-bold">Cerita kami</h2>
        <p className="text-lg leading-relaxed">
          Ceritakan bagaimana semua ini dimulai, masalah apa yang ingin
          diselesaikan, dan ke mana arah kalian selanjutnya.
        </p>
      </section>

      <section className="bg-[#08704e] text-white">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="text-2xl font-bold">Yang kami pegang</h2>
          <dl className="mt-8 divide-y divide-white/30">
            {values.map((v) => (
              <div
                key={v.title}
                className="grid gap-2 py-6 md:grid-cols-[1fr_2fr]"
              >
                <dt className="text-lg font-semibold">{v.title}</dt>
                <dd>{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
