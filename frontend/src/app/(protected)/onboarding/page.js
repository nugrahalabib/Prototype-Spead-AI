"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
// --- 1. GANTI IMPORT AXIOS DENGAN INSTANCE BARU KITA ---
import axiosInstance from "@/lib/axiosInstance";

// --- KOMPONEN BARU UNTUK LAYAR INISIALISASI ---
const InisialisasiAIScreen = () => {
  const [text, setText] = useState("Menganalisis profil perusahaan...");
  const messages = [
    "Mengekstrak entitas kunci dari dokumen Anda...",
    "Membangun memori awal...",
    "Inisialisasi Selesai. Selamat datang!",
  ];

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      if (index < messages.length) {
        setText(messages[index]);
      } else {
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-center animate-fade-in">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-blue-500 mx-auto mb-8"></div>
      <p className="text-xl text-white transition-opacity duration-500">
        {text}
      </p>
    </div>
  );
};
// ---------------------------------------------

const BabakSatu = ({ onNext, userName }) => {
  return (
    <div className="text-center animate-fade-in">
      <h1 className="text-4xl font-bold text-white mb-2">
        Selamat datang di Grou AI, {userName}!
      </h1>
      <p className="text-lg text-gray-400 mb-8">
        Dalam 2 menit ke depan, kita akan meletakkan fondasi untuk otak kedua
        perusahaan Anda.
      </p>
      <button
        onClick={onNext}
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
      >
        Mulai Setup
      </button>
    </div>
  );
};

const BabakDua = ({ onNext, data, setData }) => {
  const industryOptions = [
    "Teknologi & Perangkat Lunak",
    "Jasa Profesional & Konsultasi",
    "Keuangan & Asuransi",
    "Ritel & E-commerce",
    "Kesehatan & Farmasi",
    "Pendidikan",
    "Manufaktur & Industri",
    "Media & Hiburan",
    "Konstruksi & Properti",
    "Lainnya",
  ];
  const sizeOptions = [
    "1-10 Karyawan (Startup / Tim Kecil)",
    "11-50 Karyawan (UKM)",
    "51-200 Karyawan",
    "201-500 Karyawan",
    "500+ Karyawan (Korporasi)",
  ];
  const isFormValid =
    data.job_title && data.company_industry && data.company_size;

  return (
    <div className="w-full max-w-lg mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white">
          Mari Kenali Perusahaan Anda
        </h2>
        <p className="text-gray-400">
          Informasi ini membantu AI kami berbicara dalam bahasa yang sama dengan
          Anda.
        </p>
      </div>
      <div className="space-y-6">
        <div>
          <label
            htmlFor="job_title"
            className="block text-sm font-medium text-gray-300 mb-1"
          >
            Pekerjaan / Jabatan
          </label>
          <input
            type="text"
            name="job_title"
            id="job_title"
            value={data.job_title || ""}
            onChange={setData}
            placeholder="Contoh: Manajer Pemasaran"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500"
          />
        </div>
        <div>
          <label
            htmlFor="company_industry"
            className="block text-sm font-medium text-gray-300 mb-1"
          >
            Industri Perusahaan{" "}
            <span
              title="Pilihan ini membantu AI menggunakan istilah dan benchmark yang relevan dengan industri Anda."
              className="ml-2 text-gray-500 cursor-help"
            >
              (?)
            </span>
          </label>
          <select
            name="company_industry"
            id="company_industry"
            value={data.company_industry || ""}
            onChange={setData}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
          >
            <option value="" disabled>
              Pilih industri...
            </option>
            {industryOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="company_size"
            className="block text-sm font-medium text-gray-300 mb-1"
          >
            Ukuran Perusahaan{" "}
            <span
              title="Ukuran tim Anda membantu AI menyarankan alur kerja yang sesuai."
              className="ml-2 text-gray-500 cursor-help"
            >
              (?)
            </span>
          </label>
          <select
            name="company_size"
            id="company_size"
            value={data.company_size || ""}
            onChange={setData}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"
          >
            <option value="" disabled>
              Pilih ukuran perusahaan...
            </option>
            {sizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-8 text-right">
        <button
          onClick={onNext}
          disabled={!isFormValid}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md transition-all disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
};

const BabakTiga = ({ onSubmit, data, setData, files, setFiles }) => {
  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  };

  const isReadyToSubmit = files.length > 0 || data.manual_context?.length > 50;

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white">
          Hidupkan Asisten AI Anda
        </h2>
        <p className="text-gray-400">
          Berikan pengetahuan awal yang akan menjadi ingatan permanen AI Anda.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="font-semibold text-lg text-white mb-2">
            Upload Dokumen Kunci
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            Seret & letakkan atau pilih file .pdf (Profil Perusahaan, SOP, dll.)
          </p>
          <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
            />
          </div>
          <div className="mt-4 space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="text-sm text-green-400 animate-fade-in"
              >
                ✓ {file.name} <strong>(+1 Pengetahuan Ditambahkan)</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="font-semibold text-lg text-white mb-2">
            Atau Tulis Konteks Manual
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            Tulis atau tempel informasi inti perusahaan Anda.
          </p>
          <textarea
            name="manual_context"
            rows="8"
            value={data.manual_context || ""}
            onChange={setData}
            placeholder={
              "Mulai tulis di sini...\n\nContoh panduan:\n- Visi kami adalah...\n- Produk/layanan utama kami adalah...\n- Pelanggan ideal kami adalah..."
            }
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 resize-y"
          ></textarea>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={onSubmit}
          disabled={!isReadyToSubmit}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-all disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          Selesai & Inisialisasi AI
        </button>
      </div>
    </div>
  );
};

export default function OnboardingPage() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState({
    job_title: "",
    company_industry: "",
    company_size: "",
    manual_context: "",
  });
  const [files, setFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNextStep = () => setStep((prev) => prev + 1);

  const handleDataChange = (e) => {
    const { name, value } = e.target;
    setOnboardingData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOnboarding = async () => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
        const profileData = {
            company_industry: onboardingData.company_industry,
            company_size: onboardingData.company_size,
            manual_context: onboardingData.manual_context,
        };
        
        const updatedUserResponse = await axiosInstance.post(
            "/onboarding/complete",
            profileData
        );

        for (const file of files) {
            const formData = new FormData();
            formData.append("file", file);
            await axiosInstance.post("/documents/upload", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
        }
        login(updatedUserResponse.data);
        router.push("/");
    } catch (error) {
        // --- PERUBAHAN UTAMA ADA DI SINI ---
        console.error("DETAIL ERROR ONBOARDING:", error.response || error);
        alert(`Terjadi kesalahan saat menyimpan data. Silakan periksa konsol browser (F12) untuk detail teknis.`);
        // ------------------------------------
        setIsSubmitting(false);
    }
};

  const renderStep = () => {
    if (isSubmitting) {
      return <InisialisasiAIScreen />;
    }

    switch (step) {
      case 1:
        return (
          <BabakSatu
            onNext={handleNextStep}
            userName={user?.fullName || "Pengguna Baru"}
          />
        );
      case 2:
        return (
          <BabakDua
            onNext={handleNextStep}
            data={onboardingData}
            setData={handleDataChange}
          />
        );
      case 3:
        return (
          <BabakTiga
            onSubmit={handleSubmitOnboarding}
            data={onboardingData}
            setData={handleDataChange}
            files={files}
            setFiles={setFiles}
          />
        );
      default:
        return (
          <BabakSatu
            onNext={handleNextStep}
            userName={user?.fullName || "Pengguna Baru"}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-xs mx-auto mb-8">
        {step < 4 && !isSubmitting && (
          <>
            <div className="text-center text-sm text-gray-400 mb-2">
              Langkah {step} dari 3
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(step / 3) * 100}%` }}
              ></div>
            </div>
          </>
        )}
      </div>
      <div className="w-full max-w-4xl">{renderStep()}</div>
    </div>
  );
}