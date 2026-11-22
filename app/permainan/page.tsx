
"use client";

// ==================================================
// BAGIAN 1: IMPORT
// ==================================================
import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// ==================================================
// BAGIAN 2: DATA PERTANYAAN KUIS
// Ubah pertanyaan, pilihan, jawaban, dan penjelasan di sini
// answer dimulai dari angka 0
// ==================================================
const questions = [
  {
    question: "Apa fungsi utama perpustakaan?",
    options: [
      "Tempat bermain bola",
      "Tempat membaca dan mencari informasi",
      "Tempat membeli makanan",
      "Tempat tidur",
    ],
    answer: 1,
    explanation:
      "Perpustakaan merupakan tempat untuk membaca, belajar, dan mencari informasi.",
  },
  {
    question: "Apa yang harus ditentukan sebelum mencari buku?",
    options: [
      "Warna sepatu",
      "Nama teman",
      "Topik yang ingin dicari",
      "Jam bermain",
    ],
    answer: 2,
    explanation:
      "Menentukan topik membantu kita mengetahui informasi apa yang ingin dicari.",
  },
  {
    question: "Apa yang dimaksud dengan kata kunci?",
    options: [
      "Kata penting untuk pencarian informasi",
      "Nama petugas perpustakaan",
      "Nomor meja",
      "Nama ruangan",
    ],
    answer: 0,
    explanation:
      "Kata kunci merupakan kata penting yang mewakili informasi yang ingin ditemukan.",
  },
  {
    question: "Apa kegunaan katalog perpustakaan?",
    options: [
      "Menghitung jumlah pengunjung",
      "Mencari informasi koleksi buku",
      "Menghias ruangan",
      "Mencetak gambar",
    ],
    answer: 1,
    explanation:
      "Katalog membantu kita mencari informasi tentang koleksi buku perpustakaan.",
  },
  {
    question: "Apa yang harus dilakukan setelah menemukan buku?",
    options: [
      "Merusak buku",
      "Meninggalkan buku sembarangan",
      "Menjaga dan membaca buku dengan baik",
      "Mencoret halaman buku",
    ],
    answer: 2,
    explanation:
      "Buku perpustakaan harus dijaga agar tetap bisa digunakan oleh orang lain.",
  },
];

// ==================================================
// BAGIAN 3: KOMPONEN UTAMA KUIS
// ==================================================
export default function Permainan() {

  // BAGIAN 3A: PENGATURAN STATUS KUIS
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // ==================================================
  // ==================================================
// BAGIAN 3B: FUNGSI SUARA OWI
// ==================================================
     function bacaTeks(
      teks: string,
      setelahSelesai?: () => void
    ) {
      if (
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        setelahSelesai?.();
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(teks);

      utterance.lang = "id-ID";
      utterance.rate = 1.04;
      utterance.pitch = 1.2;
      utterance.volume = 1;

      utterance.onend = () => {
        setelahSelesai?.();
      };

      window.speechSynthesis.speak(utterance);
    }

  // ==================================================
  // ==================================================
// BAGIAN 3C: SUARA OTOMATIS SAAT SOAL DITAMPILKAN
// ==================================================
useEffect(() => {
  if (finished) {
    const pesanHasil =
      score === 5
        ? `Luar biasa! Petualangan selesai! Kamu mendapatkan nilai ${score} dari ${questions.length}. Kamu sudah memahami materi dengan sangat baik!`
        : score >= 3
          ? `Bagus! Petualangan selesai! Kamu mendapatkan nilai ${score} dari ${questions.length}. Kamu sudah memahami sebagian besar materi. Terus belajar, ya!`
          : `Tetap semangat! Petualangan selesai! Kamu mendapatkan nilai ${score} dari ${questions.length}. Kamu bisa mempelajari materi kembali dan mencoba lagi.`;

    bacaTeks(pesanHasil);
  } else {
    const pertanyaan = questions[current];

    const daftarPilihan = pertanyaan.options
      .map(
        (option, index) =>
          `${String.fromCharCode(65 + index)}. ... ${option}`
      )
      .join(". ");

    bacaTeks(
      `Pertanyaan ${current + 1}. ${pertanyaan.question}. ${daftarPilihan}`
    );
  }

  return () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };
}, [current, finished]);

  // ==================================================
// BAGIAN 3D: FUNGSI MEMILIH JAWABAN
// ==================================================
function chooseAnswer(index: number) {
  // Mencegah anak memilih jawaban lebih dari satu kali
  if (selected !== null) return;

  setSelected(index);

  const pertanyaan = questions[current];
  const benar = index === pertanyaan.answer;

  // Menambah skor jika jawaban benar
  if (benar) {
    setScore((previous) => previous + 1);
  }

  // Suara respons dan pindah otomatis setelah Owi selesai
  const lanjutOtomatis = () => {
    if (current === questions.length - 1) {
      setFinished(true);
    } else {
      setCurrent((previous) => previous + 1);
      setSelected(null);
    }
  };

  if (benar) {
    bacaTeks(
      `Betul sekali adik adik! ${pertanyaan.explanation}`,
      lanjutOtomatis
    );
  } else {
    bacaTeks(
      `Belum tepat adik adik! ${pertanyaan.explanation}`,
      lanjutOtomatis
    );
  }
}

  // ==================================================
  // BAGIAN 3E: FUNGSI MENUJU PERTANYAAN SELANJUTNYA
  // ==================================================
  function nextQuestion() {
    if (current === questions.length - 1) {
      setFinished(true);
    } else {
      setCurrent((previous) => previous + 1);
      setSelected(null);
    }
  }

  // ==================================================
  // BAGIAN 3F: FUNGSI MENGULANG KUIS
  // ==================================================
  function restartQuiz() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  // BAGIAN 3G: MENGAMBIL PERTANYAAN SAAT INI
  const question = questions[current];

  // ==================================================
  // BAGIAN 4: TAMPILAN KUIS
  // ==================================================
  return (
    <main className="min-h-screen bg-[#FFFDF5] text-[#34445B]">

      {/* BAGIAN 4A: NAVBAR */}
      <Navbar />

      {/* BAGIAN 4B: KONTEN KUIS */}
      <section className="mx-auto max-w-4xl px-5 py-10 sm:px-6 sm:py-14">

        {/* JUDUL KUIS */}
        <div className="text-center">
          <span className="rounded-full bg-[#E2F2FF] px-4 py-2 text-sm font-bold text-blue-700">
            MISI 6 🎮
          </span>

          <h1 className="mt-5 text-3xl font-black leading-tight text-[#354B68] sm:text-4xl">
            Kuis Seru Bersama Owi!
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600 sm:text-base">
            Yuk, uji pengetahuanmu tentang perpustakaan!
          </p>
        </div>

        {/* BAGIAN 4C: KARTU KUIS */}
        <div className="mx-auto mt-8 max-w-3xl rounded-3xl bg-white p-5 shadow-lg sm:mt-10 sm:p-8">

          {/* TAMPILAN SAAT KUIS BELUM SELESAI */}
          {!finished ? (
            <>

              {/* NOMOR PERTANYAAN DAN SKOR */}
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-[#526A87] sm:text-base">
                  Pertanyaan {current + 1} dari {questions.length}
                </p>

                <p className="text-sm font-bold text-[#E9A638] sm:text-base">
                  ⭐ Skor: {score}
                </p>
              </div>

              {/* PROGRESS BAR */}
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#F5B942] transition-all duration-500"
                  style={{
                    width: `${((current + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>

              {/* MASKOT DAN PERTANYAAN */}
              <div className="mt-7">

                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0C9] text-4xl sm:h-16 sm:w-16 sm:text-5xl">
                    🦉
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#E9A638] sm:text-sm">
                      Owi bertanya...
                    </p>

                    <p className="text-xs text-gray-500">
                      Dengarkan pertanyaan dan pilih jawabanmu!
                    </p>
                  </div>
                </div>

                <h2 className="mt-6 text-xl font-black leading-snug text-[#354B68] sm:text-2xl">
                  {question.question}
                </h2>

                {/* PILIHAN JAWABAN */}
                <div className="mt-5 grid gap-3">
                  {question.options.map((option, index) => {

                    // BAGIAN: MENENTUKAN WARNA JAWABAN
                    const isCorrect = index === question.answer;
                    const isSelected = selected === index;

                    let buttonStyle =
                      "border-gray-200 bg-white hover:border-[#F5B942] hover:bg-[#FFFCF2]";

                    if (selected !== null && isCorrect) {
                      buttonStyle =
                        "border-green-500 bg-green-50 text-green-800";
                    } else if (isSelected && !isCorrect) {
                      buttonStyle =
                        "border-red-400 bg-red-50 text-red-800";
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => chooseAnswer(index)}
                        disabled={selected !== null}
                        className={`w-full rounded-2xl border-2 p-4 text-left text-sm font-semibold leading-6 transition sm:text-base ${buttonStyle} ${
                          selected !== null
                            ? "cursor-default"
                            : "cursor-pointer"
                        }`}
                      >
                        <span className="mr-3 font-black">
                          {String.fromCharCode(65 + index)}.
                        </span>

                        {option}

                        {selected !== null && isCorrect && (
                          <span className="float-right font-black text-green-700">
                            ✓
                          </span>
                        )}

                        {isSelected && !isCorrect && (
                          <span className="float-right font-black text-red-600">
                            ✕
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* BAGIAN: PENJELASAN JAWABAN */}
                {selected !== null && (
                  <div className="mt-6 animate-[fadeIn_0.4s_ease-out] rounded-2xl bg-[#FFF0C9] p-5">

                    <p className="font-black text-[#354B68]">
                      {selected === question.answer
                        ? "🎉 Betul sekali adik adik!😄"
                        : "🌱 Belum tepat, yuk belajar lagi ya😄"}
                    </p>

                    <p className="mt-2 text-sm leading-7 text-gray-700 sm:text-base">
                      {question.explanation}
                    </p>

                    {/* TOMBOL PERTANYAAN SELANJUTNYA */}
                    <button
                      type="button"
                      onClick={nextQuestion}
                      className="mt-5 w-full rounded-xl bg-[#354B68] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#526A87] sm:w-auto sm:text-base"
                    >
                      {current === questions.length - 1
                        ? "Lihat Hasil 🏆"
                        : "Pertanyaan Selanjutnya →"}
                    </button>

                  </div>
                )}

              </div>
            </>
          ) : (

            /* ==================================================
               BAGIAN 4D: TAMPILAN HASIL KUIS
               ================================================== */
            <div className="py-8 text-center">

              <div className="text-6xl sm:text-7xl">🏆</div>

              <h2 className="mt-5 text-2xl font-black text-[#354B68] sm:text-3xl">
                Petualangan Selesai!
              </h2>

              <p className="mt-4 text-sm text-gray-600 sm:text-lg">
                Kamu mendapatkan:
              </p>

              {/* NILAI AKHIR */}
              <p className="mt-3 text-5xl font-black text-[#E9A638] sm:text-6xl">
                {score}/{questions.length}
              </p>

              {/* PESAN SESUAI NILAI */}
              <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-gray-600 sm:text-base">
                {score === 5
                  ? "Luar biasa! Kamu sudah memahami materi dengan sangat baik!"
                  : score >= 3
                    ? "Bagus kamu sudah memahami sebagian besar materi. Terus belajar ya adik adik!"
                    : "Tetap semangat! Kamu bisa mempelajari materi kembali dan mencoba lagi."}
              </p>

              {/* TOMBOL ULANGI KUIS */}
              <button
                type="button"
                onClick={restartQuiz}
                className="mt-7 rounded-xl bg-[#F5B942] px-7 py-3 font-bold text-[#60451C] transition hover:bg-[#F8C95E]"
              >
                🔄 Ulangi Kuis
              </button>

            </div>
          )}

        </div>

        {/* BAGIAN 4E: KEMBALI KE BERANDA */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm font-bold text-[#526A87] transition hover:text-[#E9A638] sm:text-base"
          >
            ← Kembali ke Beranda
          </Link>
        </div>

      </section>

      {/* BAGIAN 4F: FOOTER */}
      <Footer />

    </main>
  );
}
