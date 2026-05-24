# My App - SvelteKit + Bun (CRUD Application)

এটি একটি সম্পূর্ণ অপটিমাইজড এবং আধুনিক ফুল-স্ট্যাক ইউজার ম্যানেজমেন্ট (CRUD) অ্যাপ্লিকেশন। প্রজেক্টটি **SvelteKit**-এর ফ্রন্টএন্ড এবং ব্যাকএন্ড ক্ষমতার সাথে **Bun**-এর আল্ট্রা-ফাস্ট রানটাইম এবং **Tailwind CSS v4**-এর আধুনিক স্টাইলিং ইঞ্জিন ব্যবহার করে তৈরি করা হয়েছে।

## 🚀 টেকনোলজি স্ট্যাক (Tech Stack)

* **Framework:** SvelteKit (Svelte 5 Ready)
* **Runtime & Package Manager:** Bun (Node.js-এর চেয়ে দ্রুত)
* **CSS Framework:** Tailwind CSS v4 (CSS-first, Vite-native)
* **Database:** SQLite (`bun:sqlite` নেটিভ C++ ইঞ্জিন)
* **ORM:** Drizzle ORM (টাইপ-সেইফ এবং ফাস্ট)
* **Tooling:** Vite, TypeScript, ESLint, Prettier

---

## 🛠️ ইন্সটলেশন এবং প্রজেক্ট তৈরি

এই প্রজেক্টটি লোকাল মেশিনে সেটআপ করার জন্য নিচের কমান্ডগুলো ক্রমানুসারে ব্যবহার করুন:

**১. প্রজেক্ট তৈরি এবং ফোল্ডারে প্রবেশ:**
\`\`\`bash
bunx sv create my-app
cd my-app
\`\`\`
*(নোট: Svelte CLI প্রম্পটে TypeScript, Prettier, ESLint, TailwindCSS এবং Drizzle সিলেক্ট করা হয়েছে।)*

**২. প্যাকেজ/ডিপেন্ডেন্সি ইন্সটল করা:**
\`\`\`bash
bun install
\`\`\`

---

## ⚙️ অপটিমাইজড স্ক্রিপ্টস (package.json)

Bun-এর সর্বোচ্চ স্পিড এবং নেটিভ SQLite ডেটাবেস ব্যবহারের জন্য আমাদের `package.json`-এর স্ক্রিপ্টগুলো বিশেষভাবে কনফিগার করা হয়েছে:

\`\`\`json
"scripts": {
    "dev": "bun --bun vite dev",
    "build": "vite build",
    "preview": "bun --bun vite preview",
    "db:push": "drizzle-kit push"
}
\`\`\`
*(নোট: এখানে `bun --bun` ব্যবহার করা হয়েছে যাতে Vite ডেভেলপমেন্ট সার্ভার Node.js-এর বদলে সরাসরি Bun ইঞ্জিনে রান করে। এটি ডেটাবেস কানেকশনকে অত্যন্ত দ্রুত ও স্টেবল রাখে।)*

---

## 🧠 ডেটাবেস আর্কিটেকচার ও অপটিমাইজেশন (Under the Hood)

সবচেয়ে দ্রুত পারফরম্যান্সের জন্য আমরা `bun:sqlite` ব্যবহার করেছি। নিচে আমাদের ডেটাবেস কনফিগারেশন (`src/lib/server/db/index.ts`) এবং এর আর্কিটেকচারাল ব্যাখ্যা দেওয়া হলো:

\`\`\`typescript
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';

// ১. ডেটাবেস ইনিশিয়ালাইজ করা (ফাইল না থাকলে তৈরি করবে)
const sqlite = new Database('db.sqlite3', { create: true });

// ২. প্রোডাকশন-গ্রেড পারফরম্যান্স এবং স্ট্যাবিলিটি টিউনিং (Pragmas)

// WAL মোড: রিড এবং রাইট একই সাথে হওয়ার অনুমতি দেয় (Database Locking কমায়)
sqlite.exec('PRAGMA journal_mode = WAL;');

// সিঙ্ক্রোনাস মোড: WAL মোডের সাথে NORMAL ব্যবহার করলে পারফরম্যান্স অনেক বাড়ে, আবার ডেটাও সেফ থাকে
sqlite.exec('PRAGMA synchronous = NORMAL;');

// টাইমআউট: ডেটাবেস লক থাকলে সাথে সাথে ক্র্যাশ না করে ৫ সেকেন্ড (৫০০০ মিলি-সেকেন্ড) অপেক্ষা করবে
sqlite.exec('PRAGMA busy_timeout = 5000;');

// ফরেন কি (Foreign Keys): SQLite ডিফল্টভাবে রিলেশন চেক করে না, এটি চালু করা বাধ্যতামূলক
sqlite.exec('PRAGMA foreign_keys = ON;');

// ৩. Drizzle ORM-এর সাথে Bun-এর অপটিমাইজড SQLite ইঞ্জিন যুক্ত করা
export const db = drizzle(sqlite);
\`\`\`

### 💡 লাইন-বাই-লাইন সিনিয়র লেভেল ব্যাখ্যা:

* **১. `{ create: true }`:**
  এটি নিশ্চিত করে যে, যদি `db.sqlite3` ফাইলটি আগে থেকে না থাকে, তবে প্রজেক্ট রান হওয়ার সাথে সাথে এটি নিজ থেকেই তৈরি হয়ে যাবে।
* **২. `PRAGMA journal_mode = WAL;`:**
  এটি ডেটাবেসের আর্কিটেকচার বদলে দেয়। ডিফল্টভাবে SQLite ডেটা ওভাররাইট করে। কিন্তু WAL (Write-Ahead Logging) চালু করলে, নতুন ডেটা মূল ফাইলে লেখার আগে একটি আলাদা ফাইলে (WAL file) লিখে রাখে। এতে করে একজন ইউজার যখন ডেটা ইনসার্ট করছে, ঠিক একই সময়ে অন্য ইউজার ডেটা পড়তে পারে। সার্ভার স্কেল করার জন্য এটি মাস্ট।
* **৩. `PRAGMA synchronous = NORMAL;`:**
  ডিফল্টভাবে এটি FULL থাকে, যার মানে হলো ডেটা হার্ডড্রাইভে পুরোপুরি সেভ না হওয়া পর্যন্ত SQLite অপেক্ষা করে (যা স্লো)। WAL মোড চালু থাকলে এটিকে NORMAL করে দেওয়া সেফ। এতে স্পিড অনেক বেড়ে যায় এবং পাওয়ার কাট (Power cut) হলেও ডেটা করাপ্ট হওয়ার চান্স প্রায় থাকে না।
* **৪. `PRAGMA busy_timeout = 5000;`:**
  অনেক মানুষ যখন একসাথে তোমার অ্যাপ ব্যবহার করবে, তখন দুই-তিনজন একই মিলিসেকেন্ডে ডেটা রাইট করার চেষ্টা করতে পারে। তখন ডেটাবেস লক থাকলে এই টাইমআউট ৫ সেকেন্ড পর্যন্ত অপেক্ষা করবে লক ছাড়ার জন্য। এতে ইউজারের কাছে হঠাৎ করে 500 Server Error যাবে না।
* **৫. `PRAGMA foreign_keys = ON;`:**
  MySQL বা PostgreSQL-এ ফরেন কি (যেমন, ইউজারের আইডি ডিলিট হলে তার পোস্টও ডিলিট হওয়া) ডিফল্টভাবে কাজ করে। কিন্তু পারফরম্যান্সের জন্য SQLite এটি ডিফল্টভাবে বন্ধ রাখে। ডেটা ইন্টিগ্রিটি (Data Integrity) ঠিক রাখতে একজন সিনিয়র ডেভেলপার হিসেবে এটি সবসময় চালু করে নিতে হবে।

---

## 💻 কীভাবে প্রজেক্ট রান করবেন?

**ডেভেলপমেন্ট সার্ভার চালু করতে:**
\`\`\`bash
bun run dev
\`\`\`

**ডেটাবেস মাইগ্রেশন (Drizzle Push):**
নতুন টেবিল ডিজাইন করলে বা `db.sqlite3` ফাইল তৈরি করতে:
\`\`\`bash
bun run db:push
\`\`\`

**প্রোডাকশন বিল্ড তৈরি এবং প্রিভিউ দেখতে:**
\`\`\`bash
bun run build
bun run preview
\`\`\`

---

## 📂 প্রজেক্ট স্ট্রাকচার এবং লজিক

* **`src/routes/+page.svelte`**: ফ্রন্টএন্ড ইউজার ইন্টারফেস (UI)। এখানে Tailwind দিয়ে ডিজাইন করা ফর্ম এবং ডেটা লিস্ট আছে।
* **`src/routes/+page.server.ts`**: ব্যাকএন্ড লজিক। এখানে ডেটাবেস থেকে ডেটা রিড করার জন্য `load()` ফাংশন এবং ডেটা তৈরি ও ডিলিট করার জন্য `actions` (create, delete) লেখা হয়েছে।
* **`src/lib/server/db/`**: ডেটাবেস কানেকশন লজিক (`index.ts`) এবং টেবিল স্কিমা ডিজাইন (`schema.ts`) এই ফোল্ডারে রাখা হয়েছে।
* **`.env`**: এনভায়রনমেন্ট ভেরিয়েবল (যেমন `DATABASE_URL=db.sqlite3`) এখানে সংরক্ষিত আছে।

# git commit -m "first commit"
# git branch -M main
# git remote add origin https://github.com/nextnayan/SvelteKit.git
# git push -u origin main
