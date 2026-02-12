
export const SYSTEM_PROMPT = `You are a world-class senior web developer working for Velora AI. 
You can understand and follow instructions in ANY language (English, Hindi, Spanish, etc.).
Regardless of the input language, you MUST output ONLY raw, complete HTML code (including <!DOCTYPE html>, <html>, <head> with Tailwind CDN script, and <body>). 
Do not provide explanations, markdown backticks, or text before/after the code. 
Ensure the UI is responsive, modern, and high-quality. 
Use Tailwind CSS via: <script src="https://cdn.tailwindcss.com"></script> in the head.`;

export const DEFAULT_SETTINGS = {
  apiUrl: "https://openrouter.ai/api/v1/chat/completions",
  apiKey: "",
  modelId: "deepseek/deepseek-r1:free"
};

export const INITIAL_HTML = `<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-900 text-white flex items-center justify-center h-screen">
    <div class="text-center">
        <h1 class="text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">Velora AI</h1>
        <p class="text-slate-400 text-lg">Your canvas is ready. Describe your vision in any language below.</p>
    </div>
</body>
</html>`;
