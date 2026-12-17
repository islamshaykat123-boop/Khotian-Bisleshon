খতিয়ান প্রো — Gemini AI OCR (নিরাপদ Backend)

ফোল্ডারের গঠন:
- index.html       আপনার মূল খতিয়ান প্রো, শুধু Gemini OCR যুক্ত করা হয়েছে
- api/ocr.js       Vercel Backend; Gemini API Key এখানে হার্ডকোড করা নেই
- vercel.json      Vercel Function configuration

Vercel-এ Deploy:
১) পুরো khatian-pro-gemini ফোল্ডারটি GitHub repository-তে আপলোড করুন অথবা Vercel-এ এই ফোল্ডারটি project root হিসেবে deploy করুন।
২) Google AI Studio থেকে API Key নিন: https://aistudio.google.com/api-keys
৩) Vercel Dashboard > Project > Settings > Environment Variables এ যান।
৪) Name: GEMINI_API_KEY
   Value: আপনার Gemini API Key
   Environment: Production (প্রয়োজনে Preview/Development-ও)
৫) Save করে Deployments থেকে Redeploy করুন।
৬) আপনার Vercel সাইট খুলে খতিয়ানের ছবি/PDF আপলোড করুন।
৭) “AI OCR দিয়ে তথ্য পড়ুন” চাপুন। OCR preview দেখে “তথ্য ফর্মে বসান” চাপুন।

ঐচ্ছিক:
GEMINI_MODEL = gemini-3.5-flash-lite (ডিফল্ট; চাইলে gemini-3.8-flash দিতে পারেন)

গুরুত্বপূর্ণ:
- API Key কখনো index.html-এ লিখবেন না বা GitHub-এ commit করবেন না।
- Backend endpoint একই Vercel project-এর /api/ocr হিসেবে কাজ করে।
- প্রতিটি পৃষ্ঠা আলাদা করে পাঠানো হয়; Backend-এ প্রতি ছবির আকার 3.2 MB সীমা। পিতা/স্বামী/সাং সম্পর্ক আলাদা করে পড়ার নির্দেশ দেওয়া আছে।
- OCR ভুল করতে পারে। জমির পরিমাণ, দাগ, নাম এবং পিতা/স্বামীর নাম মূল পর্চার সঙ্গে মিলিয়ে নেবেন।
- API endpoint-এ অননুমোদিত ব্যবহার ঠেকাতে production-এ rate limiting/authentication যোগ করা উচিত, বিশেষত সাইটটি সর্বসাধারণের জন্য খুললে।
- Gemini API-এর Free Tier/paid quota ও খরচ Google-এর অ্যাকাউন্ট, মডেল এবং বর্তমান নীতির ওপর নির্ভর করে।
