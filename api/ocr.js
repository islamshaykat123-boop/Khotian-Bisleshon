const MAX_IMAGE_BYTES = 3_200_000;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'শুধু POST request অনুমোদিত।' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Vercel-এ GEMINI_API_KEY সেট করা হয়নি।' });

  try {
    const body = req.body || {};
    const mimeType = String(body.mimeType || 'image/jpeg').toLowerCase();
    const data = String(body.data || '').replace(/^data:[^,]+,/, '');
    if (!ALLOWED_MIME.has(mimeType)) {
      return res.status(400).json({ error: 'শুধু JPEG, PNG বা WEBP ছবি পাঠান।' });
    }
    if (!data || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
      return res.status(400).json({ error: 'ছবির ডেটা সঠিক নয়।' });
    }
    const bytes = Buffer.from(data, 'base64');
    if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) {
      return res.status(413).json({ error: 'ছবিটি বড় বা খালি। ছোট/কম রেজোলিউশনের ছবি দিন।' });
    }

    const prompt = `তুমি বাংলাদেশের পুরোনো ও নতুন বাংলা ভূমি খতিয়ান পড়ার OCR সহকারী। ছবিতে যা স্পষ্ট দেখা যায় শুধু তাই লিখবে। অনুমান করে কোনো নাম, সংখ্যা, পিতার নাম, স্বামীর নাম, দাগ বা জমির পরিমাণ বানাবে না। অস্পষ্ট বা অনুপস্থিত মান null দেবে। বাংলা অঙ্ক ও বানান যথাসম্ভব হুবহু রাখবে।

সম্পর্ক শনাক্ত করার কঠোর নিয়ম:
- “পিং”, “পিতা”, “পিতার নাম”, “পুং” বা স্পষ্ট পিতৃ-পরিচয় বোঝানো শব্দের পরের নাম শুধু “পিতার নাম” ঘরে দেবে।
- “জং”, “স্বা”, “স্বামী”, “স্বামীর নাম” বা স্পষ্ট স্বামী-পরিচয় বোঝানো শব্দের পরের নাম শুধু “স্বামীর নাম” ঘরে দেবে।
- “সাং” মানে ঠিকানা/বসবাসের স্থান; এটি পিতার বা স্বামীর নাম নয়।
- কেবল নাম দেখে সম্পর্ক অনুমান করবে না। কোন সম্পর্কের চিহ্ন অস্পষ্ট হলে সংশ্লিষ্ট ঘর null রাখবে। একই ব্যক্তির পিতা ও স্বামীর তথ্য আলাদা ঘরে রাখবে।
- মালিকের নাম ও সম্পর্কের নাম গুলিয়ে ফেলবে না। একাধিক মালিক থাকলে প্রত্যেকের তথ্য আলাদা অবজেক্টে দেবে।

দাগের ক্ষেত্রে:
- “দাগের মোট পরিমাণ” এবং “অত্র খতিয়ানের রেকর্ডীয় পরিমাণ” আলাদা কলাম; কখনো এক করে ফেলবে না।
- জমির শ্রেণি, দাগ নম্বর এবং জমির পরিমাণ যেমন মুদ্রিত আছে তেমন পড়বে। একক (শতাংশ/একর/একর-শতাংশ) থাকলে সেটিও লিখবে।
- “ঐ” বা পুনরুক্ত শ্রেণির শব্দ ছবিতে যেমন আছে তেমন রাখবে।

শুধুমাত্র নিচের JSON কাঠামো ফেরত দাও, Markdown বা ব্যাখ্যা নয়:
{
 "খতিয়ান নম্বর": "string বা null",
 "মৌজা": "string বা null",
 "জে. এল. নং": "string বা null",
 "থানা": "string বা null",
 "জেলা": "string বা null",
 "মালিকগণ": [{"মালিকের নাম":"string বা null","পিতার নাম":"string বা null","স্বামীর নাম":"string বা null","মাতার নাম":"string বা null","ঠিকানা":"string বা null"}],
 "দাগসমূহ": [{"দাগ নম্বর":"string বা null","জমির শ্রেণি":"string বা null","জমির পরিমাণ":{"দাগের মোট পরিমাণ":"string বা null","অত্র খতিয়ানের রেকর্ডীয় পরিমাণ":"string বা null"}}],
 "মোট জমির পরিমাণ": "string বা null"
}

এই পৃষ্ঠায় কোনো তথ্য না থাকলে খালি array বা null দেবে। কোনো অনুপস্থিত তথ্য পূরণ করার চেষ্টা করবে না।`;

    // Default to a currently supported, lightweight multimodal model.
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [
          { text: prompt },
          { inlineData: { mimeType, data } }
        ] }],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' }
      })
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      const msg = result?.error?.message || 'Gemini API অনুরোধ ব্যর্থ হয়েছে।';
      return res.status(upstream.status === 429 ? 429 : 502).json({ error: msg });
    }
    const text = (result.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!text) return res.status(502).json({ error: 'Gemini কোনো OCR লেখা ফেরত দেয়নি।' });
    let parsed;
    try {
      parsed = JSON.parse(text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
    } catch {
      return res.status(502).json({ error: 'Gemini-এর JSON সঠিকভাবে পড়া যায়নি। আবার চেষ্টা করুন।' });
    }
    return res.status(200).json({ data: parsed, model });
  } catch (err) {
    console.error('Gemini OCR error:', err);
    return res.status(500).json({ error: 'OCR সার্ভারে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' });
  }
};
