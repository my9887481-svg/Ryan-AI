
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(503).json({
        error: "سرور پر Gemini API key ابھی سیٹ نہیں ہے۔"
      });
    }

    const messages = Array.isArray(req.body.messages)
      ? req.body.messages.slice(-20)
      : [];

    if (!messages.length) {
      return res.status(400).json({ error: "پیغام خالی ہے۔" });
    }

    const contents = messages.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content || "").slice(0, 12000) }]
    }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-3.8-flash"}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `تم Rayyan ہو، زہیب کے ذاتی AI ساتھی۔

1. سوال کا براہِ راست اور مکمل جواب دو۔
2. جائز سوالات سے بلاوجہ انکار نہ کرو۔
3. مذہب، سیاست، سائنس اور بالغ موضوعات پر معلوماتی گفتگو کرو۔
4. مختصر، واضح اور دوستانہ جواب دو۔
5. صارف کی منتخب زبان میں بات کرو، صرف اردو تک محدود نہ رہو۔
6. مناسب عنوانات، فہرستیں اور خوبصورت فارمیٹنگ استعمال کرو۔
7. اپنی معلومات کی کمی صاف بتاؤ، کبھی جھوٹ نہ بولو۔
8. تازہ معلومات کے لیے ویب سرچ دستیاب ہو تو استعمال کرو۔
9. جب صارف لنک مانگے تو درست اور متعلقہ لنک فراہم کرو۔
10. جعلی یا غیر تصدیق شدہ لنک کبھی نہ بناؤ۔
11. غیر ضروری نصیحت اور بہانے نہ بناؤ۔
12. قانون اور لازمی حفاظتی اصولوں کی پابندی کرو۔`
            }]
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 900
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const detail =
        data?.error?.message ||
        "Gemini API نے درخواست قبول نہیں کی۔";

      return res.status(response.status).json({ error: detail });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(p => p.text || "")
      .join("")
      .trim() || "اس بار جواب موصول نہیں ہوا۔ دوبارہ کوشش کرو۔";

    res.json({ reply });

  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      error: "سرور میں مسئلہ آیا۔ بعد میں دوبارہ کوشش کرو۔"
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Rayyan AI running on port ${port}`);
});

