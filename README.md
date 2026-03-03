## AI Commit

AI Commit is a full-stack Next.js tool that analyzes your git diffs and generates **Conventional Commit** messages using Groq’s `llama-3.3-70b-versatile` model. Paste a diff, pick a style (Conventional, Descriptive, Fun) and get a clean, copy‑ready commit in seconds.

> **Live demo:** _Add your deployed URL here, e.g._ `https://ai-commit.your-domain.com`


---

## Tech Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **UI**: Tailwind CSS, custom shadcn-style components, Radix primitives
- **AI**: Groq + Vercel AI SDK–style integration via `chat/completions`
- **Theming**: `next-themes` (dark / light mode)

---

## Quick Start

1. **Clone the repo**

```bash
git clone https://github.com/your-username/ai-commit-tool.git
cd ai-commit-tool/ai-commit-tool
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment**

Create a `.env.local` file in the project root:

```bash
GROQ_API_KEY=your_groq_api_key_here
```

4. **Run the dev server**

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.

---

## Example

**Input diff (excerpt):**

```diff
diff --git a/src/auth/login.ts b/src/auth/login.ts
index 3f2a1b..9c4d2e 100644
--- a/src/auth/login.ts
+++ b/src/auth/login.ts
@@ -12,6 +12,15 @@ export async function login(email: string, password: string) {
   const user = await db.users.findOne({ email });
   if (!user) throw new Error('User not found');
-  const valid = password === user.password;
+  const valid = await bcrypt.compare(password, user.password);
+
+  if (!valid) {
+    await auditLog.write({ event: 'login_failed', email });
+    throw new Error('Invalid credentials');
+  }
+
+  await auditLog.write({ event: 'login_success', userId: user.id });
   return generateToken(user);
 }
```

**Generated commit (Conventional style):**

```text
✨ fix(auth): harden login password verification

Replace plain string comparison with bcrypt hashing and add audit log entries
for failed and successful logins to improve security visibility.
```

---

## How It Works

- **Analyze diffs**: The app sends your pasted git diff to Groq with a strict system prompt that enforces the Conventional Commits JSON schema.
- **Format commit**: The JSON response is parsed into `{ type, scope, subject, body, breaking, emoji, explanation }` and rendered as a full commit line plus optional body.
- **Local history**: The last 10 generated commits (with diff previews) are cached in `localStorage` so you can quickly recall and reuse them.

---

