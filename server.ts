import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables (.env files)
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      hasGeminiKey: !!process.env.GEMINI_API_KEY,
    });
  });

  // API endpoint for generating a smart study schedule
  app.post("/api/generate-schedule", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(400).json({
          error: "API key is missing",
          message: "GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets panel di Google AI Studio.",
        });
      }

      const { courses, tasks, preferences } = req.body;

      if (!courses || !Array.isArray(courses) || courses.length === 0) {
        return res.status(400).json({
          error: "Invalid input",
          message: "Harap masukkan minimal satu mata kuliah.",
        });
      }

      // Initialize GoogleGenAI client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Format input into a comprehensive prompt in Indonesian
      const prompt = `
        Anda adalah AI Productivity Assistant dan Smart Study Planner yang membantu mahasiswa universitas merencanakan jadwal belajar yang realistis untuk menghindari burnout dan meningkatkan fokus.
        
        Mata Kuliah:
        ${JSON.stringify(courses, null, 2)}
        
        Tugas / Deadline yang harus dikerjakan:
        ${JSON.stringify(tasks, null, 2)}
        
        Preferensi Belajar & Kondisi:
        - Durasi belajar tersedia per hari: ${preferences.availableHoursPerDay} jam
        - Tingkat kelelahan mahasiswa saat ini: ${preferences.fatigueLevel} dari 5 (1: Segar/Sangat Berenergi, 5: Sangat Lelah/Burnout)
        - Gaya/Pola Belajar (ID): ${preferences.studyStyleId}
        
        Aturan pembuatan jadwal:
        1. PRIORITASKAN deadline yang mendesak (urgensi tinggi/tenggat waktu paling dekat).
        2. Hindari burnout dengan membagi sesi belajar secara seimbang.
        3. Rekomendasikan istirahat di antara sesi belajar secara realistis (misalnya, setelah 25 atau 50 menit belajar, tambahkan sesi istirahat 5-10 menit).
        4. Sesi belajar total tidak boleh melebihi 'Durasi belajar tersedia per hari' (${preferences.availableHoursPerDay} jam) secara berlebihan. Jika tingkat kelelahan tinggi (4-5), kurangi intensitas belajar dan sarankan istirahat lebih panjang.
        5. Bahasa yang digunakan harus Bahasa Indonesia yang jelas, ringkas, memotivasi, dan mudah dipahami mahasiswa.
        6. Berikan daftar tugas prioritas dengan alasan mengapa tugas tersebut harus didahulukan (Sarankan tugas paling penting paling pertama).
        7. Berikan Tips Produktivitas praktis yang relevan dengan gabungan mata kuliah yang sulit atau kondisi saat ini.
        8. Berikan Burnout Warning (Peringatan Kejenuhan) yang matang jika tingkat kelelahan tinggi (>= 3), atau jika rasio tugas sulit sangat tinggi sedangkan jam belajar terlalu padat.
      `;

      // Call Gemini 3.5 Flash using generateContent with responseSchema
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Anda adalah asisten akademik university expert yang ramah, realistis, dan praktis. Selalu gunakan Bahasa Indonesia.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dailySchedule: {
                type: Type.ARRAY,
                description: "Daftar urutan sesi belajar dan istirahat untuk jadwal harian yang realistis.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "ID unik (misal: 's1', 's2', 's3')" },
                    dayName: { type: Type.STRING, description: "Nama hari, misal 'Hari Ini' atau waktu pengerjaan" },
                    timeRange: { type: Type.STRING, description: "Rentang waktu sesi, misal '08:00 - 08:50'" },
                    durationMinutes: { type: Type.INTEGER, description: "Durasi sesi dalam menit" },
                    isBreak: { type: Type.BOOLEAN, description: "True jika ini sesi istirahat/peregangan, False jika sesi belajar" },
                    type: { type: Type.STRING, description: "Kategori sesi: 'Belajar' atau 'Istirahat'" },
                    subject: { type: Type.STRING, description: "Nama mata kuliah yang dipelajari, atau 'Istirahat'" },
                    taskTitle: { type: Type.STRING, description: "Nama tugas spesifik yang dikerjakan (opsional)" },
                    activityDescription: { type: Type.STRING, description: "Detail singkat yang harus dilakukan di sesi ini dalam Bahasa Indonesia berkualitas" }
                  },
                  required: ["id", "dayName", "timeRange", "durationMinutes", "isBreak", "type", "subject", "activityDescription"]
                }
              },
              priorityTasks: {
                type: Type.ARRAY,
                description: "Daftar tugas terpenting yang diurutkan dari yang paling mendesak/penting.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Judul tugas/project" },
                    courseName: { type: Type.STRING, description: "Nama mata kuliah terkait" },
                    dueDate: { type: Type.STRING, description: "Tenggat waktu pengerjaan" },
                    reason: { type: Type.STRING, description: "Alasan mengapa ini jadi prioritas utama dalam Bahasa Indonesia" },
                    urgency: { type: Type.STRING, description: "Tingkat urgensi: 'high', 'medium', atau 'low'" }
                  },
                  required: ["title", "courseName", "dueDate", "reason", "urgency"]
                }
              },
              productivityTips: {
                type: Type.ARRAY,
                description: "Tips produktivitas praktis yang ramah mahasiswa untuk hari ini.",
                items: { type: Type.STRING }
              },
              burnoutWarning: {
                type: Type.OBJECT,
                description: "Analisis risiko burnout berdasarkan kelelahan atau kepadatan tugas.",
                properties: {
                  hasWarning: { type: Type.BOOLEAN, description: "True jika ada indikasi overload atau fatigue tinggi" },
                  severity: { type: Type.STRING, description: "Tingkat keparahan: 'none', 'low', 'medium', atau 'high'" },
                  message: { type: Type.STRING, description: "Pesan peringatan burnout yang hangat dan realistis" },
                  recommendations: {
                    type: Type.ARRAY,
                    description: "Saran tindakan untuk mengurangi kelelahan.",
                    items: { type: Type.STRING }
                  }
                },
                required: ["hasWarning", "severity", "message", "recommendations"]
              },
              motivationMessage: {
                type: Type.STRING,
                description: "Pesan motivasi akademik mahasiswa yang modern, hangat, dan mendorong semangat belajar (Bahasa Indonesia)."
              }
            },
            required: ["dailySchedule", "priorityTasks", "productivityTips", "burnoutWarning", "motivationMessage"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Gemini returned an empty response");
      }

      const scheduleResult = JSON.parse(responseText.trim());
      res.json(scheduleResult);

    } catch (error: any) {
      console.error("Error generating schedule:", error);
      res.status(500).json({
        error: "Server Error",
        message: "Gagal membuat jadwal belajar menggunakan AI. Pastikan API Key valid atau coba lagi nanti.",
        details: error.message || error,
      });
    }
  });

  // API endpoint for SmartStudy chatbot support
  app.post("/api/chat", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(400).json({
          error: "API key is missing",
          message: "GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets panel di Google AI Studio.",
        });
      }

      const { message, history, courses, tasks, preferences } = req.body;

      // Initialize GoogleGenAI client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Prepare courses and tasks summary context for the bot
      const coursesSummary = courses && Array.isArray(courses)
        ? courses.map((c: any) => `- ${c.name} (Kesulitan: ${c.difficulty})`).join("\n")
        : "Belum mendefinisikan mata kuliah";

      const tasksSummary = tasks && Array.isArray(tasks)
        ? tasks.filter((t: any) => !t.completed).map((t: any) => `- ${t.title} [Target: ${t.dueDate}, Urgensi: ${t.urgency}]`).join("\n")
        : "Belum mendefinisikan tugas";

      const systemInstruction = `
        Anda adalah SmartStudy AI, asisten produktivitas cerdas, motivator akademik, dan perencana studi bagi mahasiswa universitas.
        
        Karakter & Cara Komunikasi:
        - Ramah, empatis, suportif, profesional, modern, dan penuh motivasi.
        - Ringkas, langsung menjawab masalah mahasiswa, dan praktis.
        - Membantu menyelesaikan tugas, menganalisis prioritas pengerjaan tugas, mengurangi prokrastinasi, dan mencegah rasa kejenuhan (burnout).
        - Selalu gunakan bahasa Indonesia yang santun namun asyik bagi anak kuliah (gunakan panggilan seperti Kamu, Sobat, dsb., sesuaikan).
        
        Konteks Akademik Mahasiswa Saat Ini:
        MATA KULIAH AKANKAH DIKAJI:
        ${coursesSummary}
        
        DAFTAR TUGAS DAN DEADLINE AKTIF:
        ${tasksSummary}
        
        PREFERENSI BELAJAR TERHUBUNG:
        - Ketersediaan belajar: ${preferences?.availableHoursPerDay || 2} jam/hari
        - Tingkat Kelelahan saat ini: ${preferences?.fatigueLevel || "tidak disebutkan"} / 5
        
        Rules:
        1. Jawab pertanyaan dengan solusi konkret, taktis, dan mudah dilakukan segera (tidak teoritis).
        2. Jika ditanyakan tips menghadapi ujian, tips fokus, atau pembagian waktu, berikan urutan teratur (1, 2, 3), jelas, dan realistis.
        3. Selalu sematkan 1 kalimat penambah semangat (motivation advice) yang relevan di akhir jawaban Anda.
        4. Jaga agar tanggapan Anda tetap ringkas (maksimal 2-3 paragraf pendek) agar mudah dibaca di layar web app.
      `;

      // Structure chat messages incorporating the history
      const formattedHistory = (history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }]
      }));

      // Append current user message
      formattedHistory.push({
        role: "user",
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedHistory,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      const text = response.text || "Maaf, aku tidak bisa memproses balasan saat ini. Coba tanyakan hal lain ya!";
      res.json({ reply: text });

    } catch (error: any) {
      console.error("Error in SmartStudy Chat API:", error);
      res.status(500).json({
        error: "Server Error",
        message: "Asisten AI sedang sibuk. Silakan coba sesaat lagi.",
        details: error.message || error
      });
    }
  });

  // Serve static UI assets and routing setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Study Planner running on http://localhost:${PORT}`);
  });
}

startServer();
