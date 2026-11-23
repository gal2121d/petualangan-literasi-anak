
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import NavbarBalita from "@/components/NavbarBalita";
import Footer from "@/components/Footer";
import NavigasiBalita from "@/components/NavigasiBalita";

export default function PermainanOwi() {
  const router = useRouter();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [speechMessage, setSpeechMessage] = useState("");
  const [isNavigating, setIsNavigating] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // DATA HEWAN DAN AUDIO
  const animals = [
    { icon: "🐱", name: "Kucing", audio: "kucing.mp3.wav" },
    { icon: "🐦", name: "Burung", audio: "burung.mp3.wav" },
    { icon: "🐸", name: "Katak", audio: "kodok.mp3.wav" },
    { icon: "🐮", name: "Sapi", audio: "sapi.mp3.wav" },
  ];

  // MENGHENTIKAN AUDIO DAN JEDA SEBELUMNYA
  function stopAudio() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
      audioRef.current = null;
    }
  }

  // MEMBERSIHKAN AUDIO DAN RESET SAAT HALAMAN DIBUKA KEMBALI
  useEffect(() => {
    function resetPermainan() {
      stopAudio();
      setSelectedAnswer(null);
      setSpeechMessage("");
      setIsNavigating(false);
    }

    function handlePageShow() {
      resetPermainan();
    }

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      stopAudio();
    };
  }, []);

  // MEMUTAR AUDIO DARI FOLDER PUBLIC/AUDIO
  function playAudio(fileName: string, onEnded?: () => void, onError?: () => void) {
    stopAudio();

    const audio = new Audio(`/audio/${fileName}`);
    audioRef.current = audio;

    let hasError = false;

    function handleAudioError() {
      if (hasError) return;
      hasError = true;

      if (audioRef.current === audio) {
        audioRef.current = null;
      }

      setSpeechMessage(`Audio ${fileName} tidak dapat diputar. Periksa nama dan lokasi file.`);
      onError?.();
    }

    audio.onended = () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
      }

      onEnded?.();
    };

    audio.onerror = handleAudioError;

    audio.play().catch(() => {
      handleAudioError();
    });
  }

  // MEMUTAR PETUNJUK PERMAINAN
  function playInstruction() {
    if (isNavigating) return;

    setSpeechMessage("Owi sedang memberikan petunjuk. Yuk, dengarkan!");

    playAudio("main.wav");
  }

  // MEMILIH HEWAN
  function chooseAnswer(item: (typeof animals)[number]) {
    if (isNavigating) return;

    setSelectedAnswer(item.icon);

    // JIKA JAWABAN BENAR: KUCING
    if (item.name === "Kucing") {
      setIsNavigating(true);
      setSpeechMessage("🎉 Hore! Benar sekali! Dengarkan suara kucing!");

      playAudio(
        item.audio,
        () => {
          setSpeechMessage("Hebat! Sebentar lagi kita lanjut ke petualangan berikutnya!");

          // JEDA 2 DETIK SETELAH AUDIO HEWAN SELESAI
          timeoutRef.current = setTimeout(() => {
            router.push("/dunia-kecil-owi/penutup");
          }, 2000);
        },
        () => {
          setIsNavigating(false);
        }
      );
    } else {
      // JIKA JAWABAN SALAH
      setSpeechMessage("Belum tepat. Dengarkan suara hewannya, lalu coba lagi!");

      playAudio(item.audio, () => {
        // SETELAH SUARA HEWAN SELESAI, PETUNJUK DIPUTAR KEMBALI
        playAudio("main.wav");
        setSpeechMessage("Yuk, coba lagi! Mana gambar kucing?");
      });
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#FFFDF5] text-[#34445B]">
      <NavbarBalita />

      <section id="permainan-owi" className="bg-[#F1E8FF] px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="font-bold text-[#9673C2]">🎮 Saatnya bermain!</p>

            <h1 className="mt-2 text-3xl font-black text-[#354B68] md:text-4xl">
              Bermain Bersama Owi
            </h1>

            <p className="mt-3 text-gray-600">
              Ayo, bantu Owi menemukan gambar yang benar!
            </p>
          </div>

          <div className="mt-10 rounded-3xl bg-white p-6 text-center shadow-sm md:p-10">
            <h2 className="mt-4 text-xl font-black text-[#354B68]">
              Mana gambar kucing?
            </h2>

            <button
              type="button"
              onClick={playInstruction}
              disabled={isNavigating}
className="mt-3 rounded-xl bg-[#FFF0C9] px-5 py-3 font-bold text-[#805B24] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#FFE5A3] hover:shadow-md"            >
              🔊 Dengarkan Pertanyaan
            </button>

            {/* PILIHAN EMPAT HEWAN */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {animals.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => chooseAnswer(item)}
                  disabled={isNavigating}
                  className="rounded-3xl border-2 border-[#E8DDF7] bg-[#FBF8FF] p-4 transition hover:-translate-y-2 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label={`Pilih ${item.name}`}
                >
                  <span className="block text-5xl md:text-7xl">
                    {item.icon}
                  </span>

                  <span className="mt-3 block text-sm font-bold text-[#536B89]">
                    {item.name}
                  </span>
                </button>
              ))}
            </div>

            {/* PESAN JAWABAN */}
            {selectedAnswer && (
              <div className="mt-6 rounded-2xl bg-[#E4F5DF] p-5">
                {selectedAnswer === "🐱" ? (
                  <p className="font-black text-[#477B43]">
                    🎉 Hore! Pintar sekali! Itu gambar kucing!
                  </p>
                ) : (
                  <p className="font-bold text-[#805B24]">
                    Yuk, coba lagi! Cari gambar kucing, ya!
                  </p>
                )}
              </div>
            )}

            {/* PESAN AUDIO */}
            {speechMessage && (
              <p
                role="status"
                aria-live="polite"
                className="mt-5 text-sm font-semibold text-[#536B89]"
              >
                {speechMessage}
              </p>
            )}
          </div>
        </div>
      </section>

      <NavigasiBalita
        previousHref="/dunia-kecil-owi/perpustakaan"
        nextHref="/dunia-kecil-owi/penutup"
      />

      <Footer />
    </main>
  );
}
