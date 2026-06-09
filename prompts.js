// SigmaGPT Prompt Library
const defaultPrompts = [
  {
    id: "code-refactor",
    category: "Coding",
    title: "Refactor Code & Explain",
    prompt: "Refactor the following code to make it more clean, performant, and readable. Add comments and explain your design choices:\n\n```js\n// Paste your code here\n```"
  },
  {
    id: "code-bug",
    category: "Coding",
    title: "Find & Fix Bugs",
    prompt: "Analyze the following code for bugs, logic errors, and security vulnerabilities. Explain the issues found and provide the corrected code:\n\n```python\n# Paste code here\n```"
  },
  {
    id: "code-regex",
    category: "Coding",
    title: "Generate Regular Expression",
    prompt: "Create a regex pattern that matches the following criteria. Also, provide a breakdown explanation of how the pattern works:\nCriteria: "
  },
  {
    id: "write-email",
    category: "Writing",
    title: "Professional Email Drafter",
    prompt: "Draft a professional email to [Recipient Name] regarding [Topic]. Tone should be [polite/assertive/persuasive] and it should conclude with a clear call-to-action."
  },
  {
    id: "write-blog",
    category: "Writing",
    title: "SEO Blog Outline & Hook",
    prompt: "Write a compelling introduction hook and a detailed outline for a blog post about '[Topic]'. Target audience: [Audience]. Keywords to include: [Keywords]."
  },
  {
    id: "write-summarize",
    category: "Writing",
    title: "Executive Summary",
    prompt: "Summarize the text below into three clear bullet points, followed by a one-sentence takeaway. Focus on actionable insights:\n\n[Paste text here]"
  },
  {
    id: "mkt-social",
    category: "Marketing",
    title: "Social Media Post Pack",
    prompt: "Generate 3 alternative social media posts to launch [Product/Service]. Include catchy hooks, relevant hashtags, and a distinct call-to-action for LinkedIn, Twitter, and Instagram."
  },
  {
    id: "mkt-slogan",
    category: "Marketing",
    title: "Slogan & Brand Generator",
    prompt: "Brainstorm 10 catchy, modern, and memorable slogans for a brand that does: [Description of brand/service]. State the emotional hook for each."
  },
  {
    id: "edu-explain",
    category: "Education",
    title: "Explain Like I'm Five (ELI5)",
    prompt: "Explain the concept of '[Complex Topic]' like I am 5 years old. Use an analogy and keep the vocabulary simple and engaging."
  },
  {
    id: "edu-quiz",
    category: "Education",
    title: "Generate a Practice Quiz",
    prompt: "Create a 5-question multiple-choice quiz on '[Topic]' to test my understanding. Include the correct answers and a brief explanation for each at the very end."
  },
  {
    id: "prod-meeting",
    category: "Productivity",
    title: "Action Items from Minutes",
    prompt: "Extract a clean list of actionable tasks, assigned owners, and deadlines from these meeting notes:\n\n[Paste notes here]"
  },
  {
    id: "prod-brainstorm",
    category: "Productivity",
    title: "10x Idea Generator",
    prompt: "I want to solve [Problem]. Brainstorm 10 creative, out-of-the-box ideas or solutions. Rate each solution's feasibility on a scale of 1-10."
  }
];

function getPrompts() {
  const custom = localStorage.getItem("sigmagpt_custom_prompts");
  const customList = custom ? JSON.parse(custom) : [];
  return [...defaultPrompts, ...customList];
}

function saveCustomPrompt(title, category, prompt) {
  const custom = localStorage.getItem("sigmagpt_custom_prompts");
  const customList = custom ? JSON.parse(custom) : [];
  const newPrompt = {
    id: "custom-" + Date.now(),
    category: category || "Custom",
    title,
    prompt
  };
  customList.push(newPrompt);
  localStorage.setItem("sigmagpt_custom_prompts", JSON.stringify(customList));
  return newPrompt;
}

function deleteCustomPrompt(id) {
  const custom = localStorage.getItem("sigmagpt_custom_prompts");
  if (!custom) return;
  let customList = JSON.parse(custom);
  customList = customList.filter(p => p.id !== id);
  localStorage.setItem("sigmagpt_custom_prompts", JSON.stringify(customList));
}
