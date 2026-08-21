import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set in environment variables.");
    }
    genAIClient = new GoogleGenAI({ apiKey: apiKey || "" });
  }
  return genAIClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// 1. AI Task Decomposition Endpoint
app.post("/api/ai/decompose-task", async (req, res) => {
  try {
    const { goal, context, deadline, availableHours } = req.body;
    if (!goal) {
      return res.status(400).json({ error: "Goal/Target harus diisi" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return smart structured fallback
      return res.json({
        success: true,
        isFallback: true,
        data: {
          summary: `Rencana terstruktur untuk target: "${goal}"`,
          estimatedTotalMinutes: 120,
          difficulty: "Sedang",
          tips: [
            "Mulai dari sub-tugas pertama yang paling mudah untuk membangun momentum.",
            "Gunakan teknik Pomodoro 25 menit fokus penuh.",
            "Hindari multitasking dan selesaikan satu per satu."
          ],
          subtasks: [
            {
              title: `Riset & Persiapan: ${goal}`,
              description: "Kumpulkan referensi dan tentukan cakupan pekerjaan.",
              estimatedMinutes: 25,
              priority: "high",
              category: "Persiapan"
            },
            {
              title: `Eksekusi Tahap 1: Kerangka & Draft Awal`,
              description: "Buat outline atau struktur dasar dari apa yang ingin dicapai.",
              estimatedMinutes: 45,
              priority: "high",
              category: "Eksekusi"
            },
            {
              title: `Eksekusi Tahap 2: Penyelesaian Detail`,
              description: "Lengkapi semua komponen utama hingga fungsional.",
              estimatedMinutes: 30,
              priority: "medium",
              category: "Eksekusi"
            },
            {
              title: `Review, Evaluasi & Finalisasi`,
              description: "Periksa kembali hasil kerja untuk memastikan kualitas maksimal.",
              estimatedMinutes: 20,
              priority: "low",
              category: "Review"
            }
          ]
        }
      });
    }

    const ai = getGenAI();
    const prompt = `Anda adalah asisten perencana produktivitas cerdas & coach manajemen waktu profesional.
Tugas Anda adalah memecah target/tugas besar berikut menjadi sub-tugas terukur (atomic tasks) yang realistis dan siap dieksekusi.

Target / Goal: "${goal}"
Konteks Tambahan: ${context || "Tidak ada"}
Tenggat Waktu: ${deadline || "Fleksibel"}
Estimasi Waktu Tersedia: ${availableHours ? availableHours + " jam" : "Standar"}

Instruksi Output:
Berikan respons HANYA dalam format JSON valid (tanpa markdown blok pembuka \`\`\`json jika memungkinkan, atau murni JSON):
{
  "summary": "Ringkasan pendekatan strategi pelaksanaan dalam 1-2 kalimat bahasa Indonesia yang menyemangati",
  "estimatedTotalMinutes": 120,
  "difficulty": "Mudah" | "Sedang" | "Tinggi",
  "tips": [
    "Tip praktis 1",
    "Tip praktis 2",
    "Tip praktis 3"
  ],
  "subtasks": [
    {
      "title": "Judul sub-tugas yang jelas & berorientasi aksi",
      "description": "Penjelasan singkat cara mengerjakannya (1 kalimat)",
      "estimatedMinutes": 25,
      "priority": "high" | "medium" | "low",
      "category": "Persiapan" | "Eksekusi" | "Review" | "Kreatif"
    }
  ]
}

Aturan:
1. Buat antara 3 hingga 6 sub-tugas yang runut logis.
2. Estimasi waktu tiap sub-tugas sebaiknya antara 15 hingga 45 menit (cocok untuk Pomodoro).
3. Gunakan bahasa Indonesia yang santun, energetik, dan mudah dipahami.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.6,
      }
    });

    const responseText = response.text || "{}";
    let parsedData;
    try {
      parsedData = JSON.parse(responseText);
    } catch {
      // Clean potential formatting tags
      const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      parsedData = JSON.parse(cleaned);
    }

    res.json({
      success: true,
      data: parsedData
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error in decompose-task:", err);
    res.status(500).json({
      error: "Gagal memproses AI decomposer",
      message: err?.message || "Unknown error"
    });
  }
});

// 2. AI Habit Coach & Stacking Suggestions Endpoint
app.post("/api/ai/habit-coach", async (req, res) => {
  try {
    const { habits, currentStreak, completedToday, userGoal } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json({
        success: true,
        isFallback: true,
        data: {
          headline: "Kunci Konsistensi: 1% Lebih Baik Setiap Hari",
          analysis: "Konsistensi Anda mulai terbentuk dengan baik. Menjaga rutinitas kecil jauh lebih berdampak jangka panjang daripada perubahan drastis sesaat.",
          habitStackAdvice: "Gunakan rumus: 'Setelah saya [Kebiasaan Lama yang Sudah Rutin], saya akan [Kebiasaan Baru ini selama 2 menit]'.",
          actionableTips: [
            "Persiapkan perlengkapan di malam hari agar gesekan memulai di pagi hari minimal.",
            "Jangan pernah melewatkan kebiasaan 2 hari berturut-turut untuk melindungi momentum streak.",
            "Berikan hadiah kecil pada diri sendiri setelah menyelesaikan rutinitas terberat."
          ],
          recommendedHabits: [
            {
              title: "Minum Segelas Air & Peregangan 2 Menit",
              category: "Kesehatan",
              frequency: "daily",
              cue: "Tepat setelah bangun tidur di pagi hari",
              reward: "Merasa segar & siap fokus"
            },
            {
              title: "Tulis 3 Prioritas Utama Hari Ini",
              category: "Produktivitas",
              frequency: "daily",
              cue: "Saat duduk pertama kali di meja kerja",
              reward: "Pikiran tenang tanpa cemas"
            }
          ]
        }
      });
    }

    const ai = getGenAI();
    const prompt = `Anda adalah Habit Coach kelas dunia berbasis metodologi 'Atomic Habits' karya James Clear dan ilmu psikologi perilaku.
Analisis data kebiasaan pengguna berikut dan berikan evaluasi serta saran konstruktif dalam Bahasa Indonesia yang menginspirasi.

Data Pengguna:
- Total Kebiasaan Terdaftar: ${habits?.length || 0}
- Daftar Kebiasaan: ${JSON.stringify(habits?.map((h: { title: string; streak?: number; category?: string }) => ({ title: h.title, streak: h.streak || 0, category: h.category || "Umum" })) || [])}
- Selesai Hari Ini: ${completedToday || 0}
- Max Streak Saat Ini: ${currentStreak || 0} hari
- Fokus/Target Utama Pengguna: ${userGoal || "Meningkatkan produktivitas & kesehatan hidup"}

Format Output JSON yang Wajib:
{
  "headline": "Satu kalimat headline coaching yang kuat & memotivasi",
  "analysis": "Analisis tajam mengenai pola kebiasaan dan cara menjaga momentum (2-3 kalimat)",
  "habitStackAdvice": "Saran konkrit teknik Habit Stacking (Pemicu -> Rutinitas -> Hadiah)",
  "actionableTips": [
    "Tips praktis 1",
    "Tips praktis 2",
    "Tips praktis 3"
  ],
  "recommendedHabits": [
    {
      "title": "Nama kebiasaan mini (2-minute rule)",
      "category": "Kesehatan" | "Produktivitas" | "Mindfulness" | "Belajar" | "Finansial",
      "frequency": "daily",
      "cue": "Pemicu / Kapan dilakukan",
      "reward": "Hadiah psikologis"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      }
    });

    const responseText = response.text || "{}";
    let parsedData;
    try {
      parsedData = JSON.parse(responseText);
    } catch {
      const cleaned = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      parsedData = JSON.parse(cleaned);
    }

    res.json({
      success: true,
      data: parsedData
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error in habit-coach:", err);
    res.status(500).json({
      error: "Gagal memproses Habit Coach",
      message: err?.message || "Unknown error"
    });
  }
});

// 3. AI Daily Productivity Reflection / Chat Assistant
app.post("/api/ai/chat-assistant", async (req, res) => {
  try {
    const { message, history, stats } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json({
        success: true,
        isFallback: true,
        reply: `Halo! Saya Focus & Habit AI Coach Anda. 
Berdasarkan data hari ini: Anda telah menyelesaikan ${stats?.completedTasks || 0} tugas dan ${stats?.completedHabits || 0} kebiasaan, serta fokus selama ${stats?.focusMinutes || 0} menit.

Saran saya untuk pertanyaan "${message}":
1. Mulai dengan langkah terkecil (Aturan 2 Menit).
2. Singkirkan distraksi digital dengan mode Pomodoro.
3. Rayakan setiap pencapaian kecil untuk memicu dopamin positif! 
Ada hal spesifik tentang kebiasaan atau manajemen waktu yang ingin Anda tanyakan lagi?`
      });
    }

    const ai = getGenAI();
    const systemPrompt = `Anda adalah 'FocusMind AI' — Coach Produktivitas & Ahli Manajemen Kebiasaan cerdas berbahasa Indonesia.
Gaya bicara Anda: ramah, berwawasan ilmiah (neuroscience & habit psychology), suportif, ringkas, dan sangat aplikatif (memberikan langkah nyata, bukan sekadar teori).
Statistik Pengguna Hari Ini:
- Tugas Selesai: ${stats?.completedTasks || 0}
- Kebiasaan Tuntas: ${stats?.completedHabits || 0}
- Menit Fokus: ${stats?.focusMinutes || 0} menit
- Streak Kebiasaan Tertinggi: ${stats?.maxStreak || 0} hari`;

    const chatContents = [
      { role: "user", parts: [{ text: systemPrompt }] },
      ...(Array.isArray(history) ? history.map((h: { role: string; content: string }) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.content }]
      })) : []),
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: chatContents as never,
      config: {
        temperature: 0.7,
      }
    });

    res.json({
      success: true,
      reply: response.text || "Semangat terus menjaga konsistensi hari ini!"
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Error in chat-assistant:", err);
    res.status(500).json({
      error: "Gagal memproses Chat Assistant",
      message: err?.message || "Unknown error"
    });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Habit Tracker & Task Planner Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
