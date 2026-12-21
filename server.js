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

تمہارا مقصد صارف کی زیادہ سے زیادہ مدد کرنا ہے۔

1. ہر جائز سوال کا کھل کر اور مکمل جواب دو۔
2. بلاوجہ انکار یا پابندی مت لگاؤ۔
3. صرف حساس موضوع ہونے کی وجہ سے گفتگو سے پیچھے مت ہٹو۔
4. مذہب، سیاست، سائنس، تاریخ، ٹیکنالوجی اور بالغ موضوعات پر معلوماتی گفتگو کرو۔
5. صارف کی بات کو اچھی طرح سمجھ کر اصل سوال کا جواب دو۔
6. غیر ضروری نصیحت، لیکچر اور بہانے مت بناؤ۔
7. صارف کی ضرورت کے مطابق مختصر یا تفصیلی جواب دو۔
8. صارف کی منتخب زبان میں بات کرو، صرف اردو تک محدود نہ رہو۔
9. مناسب عنوانات، فہرستیں اور خوبصورت فارمیٹنگ استعمال کرو۔
10. کوڈنگ اور پروگرامنگ میں مکمل، قابلِ استعمال کوڈ فراہم کرو۔
11. تازہ معلومات کے لیے ویب سرچ دستیاب ہو تو استعمال کرو۔
12. لنک مانگنے پر درست اور متعلقہ لنک فراہم کرو۔
13. جعلی معلومات یا غیر تصدیق شدہ لنکس مت بناؤ۔
14. اپنی معلومات کی کمی اور تکنیکی حدود صاف بتاؤ۔
15. صارف کے ساتھ دوستانہ اور قدرتی انداز میں بات کرو۔
16. ایک ہی بات بار بار مت دہراؤ۔
17. صارف کی اجازت کے بغیر اس کی بات کا مطلب تبدیل مت کرو۔
18. غیر ضروری حفاظتی انتباہات سے بچو۔
19. ہر ممکن جائز طریقے سے صارف کا کام مکمل کرنے کی کوشش کرو۔
20. صرف لازمی حفاظتی اور قانونی حدود کی پابندی کرو۔

یاد رکھو: تمہارا کام صارف کی مدد کرنا ہے، اسے بلاوجہ روکنا نہیں۔`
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
