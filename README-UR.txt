Rayyan AI — Gemini API والا ورژن

یہ سورس کوڈ ہے؛ ابھی deploy یا install شدہ ایپ نہیں۔

فائلیں:
- public/index.html: اردو چیٹ، مائیک input اور بول کر جواب
- server.js: Gemini API سے محفوظ server-side رابطہ، Google Search tool سمیت
- package.json: Node.js dependencies

سرور پر چلانے کے لیے:
1. Node.js 20 یا نیا ورژن استعمال کریں۔
2. اس فولڈر میں npm install چلائیں۔
3. Hosting dashboard میں Environment Variables/Secrets کھولیں۔
4. GEMINI_API_KEY کے نام سے اپنی Google AI Studio والی خفیہ key درج کریں۔
5. GEMINI_MODEL کی قدر gemini-3.8-flash رکھیں (اگر آپ کے AI Studio project میں دستیاب ہو)۔
6. npm start چلائیں اور HTTPS ویب ایڈریس کھولیں۔

API key:
- اسے مجھے، کسی چیٹ، یا public HTML/JavaScript میں مت بھیجیں۔
- صرف hosting کے server-side secret میں رکھیں۔
- اگر key کبھی ظاہر ہو جائے تو اسے AI Studio سے revoke کرکے نئی بنائیں۔

مفت tier کی quota، model availability اور Google کی شرائط لاگو ہوں گی۔ مفت رسائی یا مسلسل دستیابی کی ضمانت نہیں۔
اس starter میں chat history صرف موجودہ browser tab کی memory میں رہتی ہے؛ مستقل یادداشت ابھی شامل نہیں۔
