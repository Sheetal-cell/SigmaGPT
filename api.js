// SigmaGPT API Integration and Mock Streamer Module

const API_KEYS = {
  openai: () => localStorage.getItem("sigmagpt_openai_key") || "",
  gemini: () => localStorage.getItem("sigmagpt_gemini_key") || ""
};

// Mock response repository for realistic simulation
const mockResponses = {
  code: `Here is a complete, modern implementation of a **Glassmorphic Interactive Card** component using HTML and CSS.

### 1. HTML Structure
We will use a simple card container with visual layers for the glowing backdrop.
\`\`\`html
<div class="card-container">
  <div class="card-glow"></div>
  <div class="card-content">
    <div class="card-icon">⚡</div>
    <h3>Sigma Card</h3>
    <p>A beautiful glassmorphic container with micro-animations and smooth CSS transitions.</p>
    <button class="card-btn">Explore More</button>
  </div>
</div>
\`\`\`

### 2. Styling (CSS)
We achieve the glassmorphism using \`backdrop-filter: blur()\` combined with a semi-transparent border and background.
\`\`\`css
.card-container {
  position: relative;
  width: 300px;
  padding: 30px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(12px);
  color: #fff;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.card-container:hover {
  transform: translateY(-5px);
  border-color: rgba(0, 242, 254, 0.5);
}

.card-glow {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(0, 242, 254, 0.15) 0%, transparent 60%);
  pointer-events: none;
}
\`\`\`

### 3. Key Design Notes
- **Backdrop Filter**: This is the core property that creates the frosted glass look.
- **Radial Glow**: A smooth radial gradient moves with hover (or stays static) to add depth.
- **Borders**: Thin, semi-transparent borders accentuate the glass edges.`,

  math: `Here is an analysis of the quadratic formula and its application.

### The Quadratic Formula
For any quadratic equation of the form:
$$ax^2 + bx + c = 0$$

The values of $x$ (roots) can be calculated using:
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

### Step-by-Step Solving Example
Let's solve the equation: $x^2 - 5x + 6 = 0$

| Parameter | Value | Details |
| :--- | :--- | :--- |
| **a** | $1$ | Coefficient of $x^2$ |
| **b** | $-5$ | Coefficient of $x$ |
| **c** | $6$ | Constant term |

1. **Calculate the Discriminant ($D$)**:
   $$D = b^2 - 4ac = (-5)^2 - 4(1)(6)$$
   $$D = 25 - 24 = 1$$
   Since $D > 0$, there are two distinct real roots.

2. **Substitute into the Formula**:
   $$x = \\frac{-(-5) \\pm \\sqrt{1}}{2(1)} = \\frac{5 \\pm 1}{2}$$

3. **Solve for both cases**:
   - $x_1 = \\frac{5 + 1}{2} = 3$
   - $x_2 = \\frac{5 - 1}{2} = 2$

Therefore, the roots are **$x = 2$** and **$x = 3$**.`,

  writing: `Here is a drafted pitch for a revolutionary productivity app called **FlowState**.

***

**Subject**: Re-imagining Focus: A sneak peek at FlowState ⚡

Dear [Name],

Distractions cost modern professionals up to **2.5 hours per day** in lost productivity. Existing tools either block websites aggressively or dump raw data in front of you. They don't help you enter the "zone"—they just track how long you stay outside it.

We are building **FlowState**, an ambient, intelligent focus environment that:
1. **Adapts to your circadian rhythm** to recommend optimal deep-work periods.
2. **Generates generative soundscapes** customized dynamically based on your keystroke cadence.
3. **Implements interactive gamified sprints** that reward micro-achievements.

I would love to invite you to join our private beta next week. Let me know if you have 5 minutes to connect this Thursday!

Warm regards,

**The FlowState Team**  
*FlowState Tech Inc.*  
[FlowState Website]`,

  default: `I am **SigmaGPT**, a highly-optimized, premium conversational assistant. I'm here to assist you with a wide range of tasks—from writing complex code and analyzing data to crafting copy, explaining complex concepts, or just brainstorming ideas.

### Key Capabilities
- **Advanced Coding**: Interactive code generation, debugging, explaining, and refactoring.
- **Structured Output**: Clear markdown tables, lists, checklists, and step-by-step guides.
- **Creative Writing**: High-converting copy, professional emails, blogs, and letters.
- **API Sandbox**: Fully integrated with your own Gemini or OpenAI API keys for real intelligence.

How can I help you today? Feel free to type a prompt or choose from the templates library!`
};

function getMockResponseText(prompt) {
  const p = prompt.toLowerCase().trim();
  
  // Greetings
  if (p === "hi" || p === "hello" || p === "hey" || p.startsWith("hello ") || p.startsWith("hi ") || p.startsWith("hey ")) {
    return `Hello! I am **SigmaGPT**, your premium AI workspace companion. 

How are you doing today? I can help you write code, draft pitches, solve math, or format tables. Try typing one of the following prompts or select from the Templates drawer:
- *"show me some python code"*
- *"tell me a developer joke"*
- *"write an email template"*
- *"how do I use real API keys?"*`;
  }
  
  // Identity
  if (p.includes("who are you") || p.includes("your name") || p.includes("what is sigmagpt")) {
    return `I am **SigmaGPT**, a client-side artificial intelligence interface designed to look and feel premium, fast, and feature-rich.

Currently, I am running in **Local Mock Mode**, which means I simulate a streaming chatbot response locally in your browser. You can unlock my full intelligence by going to **Settings** (bottom-left) and inputting your own **OpenAI** or **Google Gemini** API key!`;
  }
  
  // Jokes
  if (p.includes("joke")) {
    const jokes = [
      `Here is a good one:

**Why do programmers prefer dark mode?**
*Because light attracts bugs!* 🪲`,
      `Here is a developer joke for you:

**How many programmers does it take to change a light bulb?**
*None, that's a hardware problem!* 💡`,
      `Here is one:

**Why did the JavaScript developer wear glasses?**
*Because he couldn't C#!* 🤓`,
      `Here is a classic:

*There are 10 types of people in the world: those who understand binary, and those who don't.* 💻`
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }
  
  // API instruction
  if (p.includes("api key") || p.includes("api credentials") || p.includes("real key") || p.includes("how to use api")) {
    return `### How to configure Real API Keys in SigmaGPT ⚡

To switch from Mock Mode to real LLM generation, follow these steps:
1. Click the **Settings** (sliders icon) in the bottom-left of the sidebar.
2. Navigate to the **API Credentials** tab.
3. Paste your key:
   - **OpenAI API Key**: Starts with \`sk-...\` (e.g., from platform.openai.com)
   - **Google Gemini API Key**: Starts with \`AIzaSy...\` (e.g., from Google AI Studio)
4. Select the corresponding model from the header dropdown (e.g., **GPT-4o** or **Gemini 1.5 Pro**).
5. Press **Save and Close**. 

Your keys are stored purely in your browser's local sandbox (\`localStorage\`) and are sent directly to the official API endpoints. They never pass through any middleman server!`;
  }
  
  // Python Code
  if (p.includes("python") && p.includes("code")) {
    return `Here is a high-performance Python script to find all prime numbers up to a limit using the **Sieve of Eratosthenes** algorithm.

### Python Sieve Algorithm
\`\`\`python
def sieve_of_eratosthenes(limit):
    """
    Returns a list of prime numbers up to 'limit'.
    """
    if limit < 2:
        return []
        
    primes = [True] * (limit + 1)
    primes[0] = primes[1] = False
    
    for number in range(2, int(limit**0.5) + 1):
        if primes[number]:
            # Mark multiples as non-prime
            for multiple in range(number * number, limit + 1, number):
                primes[multiple] = False
                
    return [num for num, is_prime in enumerate(primes) if is_prime]

# Example: Get all primes up to 50
print("Primes up to 50:")
print(sieve_of_eratosthenes(50))
# Output: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
\`\`\`

### Complexity
- **Time Complexity**: $\\mathcal{O}(N \\log(\\log N))$
- **Space Complexity**: $\\mathcal{O}(N)$ buffer size`;
  }
  
  // General Code
  if (p.includes("code") || p.includes("program") || p.includes("function") || p.includes("css") || p.includes("html") || p.includes("script") || p.includes("react")) {
    return mockResponses.code;
  }
  
  // Math
  if (p.includes("math") || p.includes("equation") || p.includes("solve") || p.includes("formula") || p.includes("calculate") || p.includes("table")) {
    return mockResponses.math;
  }
  
  // Writing
  if (p.includes("write") || p.includes("email") || p.includes("blog") || p.includes("pitch") || p.includes("story") || p.includes("letter") || p.includes("poem")) {
    return mockResponses.writing;
  }
  
  // How are you
  if (p === "how are you" || p.includes("how are you doing") || p.includes("how's it going")) {
    return `I am running at peak performance! ⚡ My response systems are active, theme engines are loaded, and typing simulators are online. 

How are you doing? Let's build something beautiful or debug some code. What is on your mind?`;
  }
  
  // Generic Fallback
  return `You asked: *"${prompt}"*

Since I am running in **Local Mock Mode** without a connected API key, I can't generate a fully customized response for this specific prompt. However, you can make me fully functional!

### Next Steps:
1. **Paste an API Key**: Go to **Settings** ➔ **API Credentials**, enter your OpenAI or Google Gemini key, and select a model.
2. **Use pre-programmed prompts**: Ask me to *"write code"*, *"solve a math equation"*, *"tell me a developer joke"*, or *"show me a python function"* to view interactive examples.
3. **Explore Themes**: Try switching visual themes (Cyberpunk, Emerald Forest, Royal Amethyst) in settings!`;
}

// Helper to check if we should run in Real Mode
function getApiMode(model) {
  const isGemini = model.includes("gemini");
  const isOpenai = model.includes("gpt");
  
  if (isGemini && API_KEYS.gemini()) return "gemini";
  if (isOpenai && API_KEYS.openai()) return "openai";
  return "mock";
}

/**
 * Streams the response chunk by chunk.
 * Returns an object with a cancel() function to stop generation.
 */
function streamResponse({
  prompt,
  model,
  history = [],
  systemPrompt = "",
  settings = {},
  onChunk,
  onDone,
  onError
}) {
  const apiMode = getApiMode(model);
  let isCancelled = false;
  let controller = null;

  const cancel = () => {
    isCancelled = true;
    if (controller) {
      controller.abort();
    }
  };

  if (apiMode === "mock") {
    // Run Simulated Streaming
    setTimeout(() => {
      if (isCancelled) return;
      
      const responseText = getMockResponseText(prompt);

      // Stream word by word
      const words = responseText.split(" ");
      let currentText = "";
      let index = 0;
      const speed = settings.speed || 30; // ms per word approx

      function streamNextWord() {
        if (isCancelled) return;
        if (index < words.length) {
          currentText += (index === 0 ? "" : " ") + words[index];
          onChunk(currentText);
          index++;
          setTimeout(streamNextWord, speed);
        } else {
          onDone(currentText);
        }
      }

      streamNextWord();
    }, 400);

    return { cancel };
  }

  // Real API Implementations
  controller = new AbortController();
  const signal = controller.signal;

  if (apiMode === "openai") {
    const key = API_KEYS.openai();
    const messages = [
      { role: "system", content: systemPrompt || "You are SigmaGPT, a helpful assistant." }
    ];
    // Map history to OpenAI schema
    history.forEach(msg => {
      messages.push({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content
      });
    });
    messages.push({ role: "user", content: prompt });

    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${key}`
      },
      body: JSON.stringify({
        model: model, // e.g. gpt-4o, gpt-3.5-turbo
        messages: messages,
        temperature: parseFloat(settings.temperature) || 0.7,
        max_tokens: parseInt(settings.maxTokens) || 2048,
        stream: true
      }),
      signal
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`OpenAI API responded with status ${response.status}`);
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let fullText = "";

        function readStream() {
          reader.read().then(({ done, value }) => {
            if (done || isCancelled) {
              onDone(fullText);
              return;
            }
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop(); // keep partial line in buffer

            for (const line of lines) {
              const cleanedLine = line.trim();
              if (cleanedLine === "") continue;
              if (cleanedLine === "data: [DONE]") {
                onDone(fullText);
                return;
              }
              if (cleanedLine.startsWith("data: ")) {
                try {
                  const json = JSON.parse(cleanedLine.substring(6));
                  const chunk = json.choices[0]?.delta?.content || "";
                  if (chunk) {
                    fullText += chunk;
                    onChunk(fullText);
                  }
                } catch (e) {
                  // Ignore parse errors on incomplete lines
                }
              }
            }
            readStream();
          }).catch(err => {
            if (!isCancelled) onError(err);
          });
        }
        readStream();
      })
      .catch(err => {
        if (!isCancelled) onError(err);
      });

  } else if (apiMode === "gemini") {
    const key = API_KEYS.gemini();
    // Gemini standard structure
    const contents = [];
    history.forEach(msg => {
      contents.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }]
      });
    });
    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const systemInstruction = systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined;
    const modelName = model === "gemini-1.5-pro" ? "gemini-1.5-pro-latest" : "gemini-1.5-flash-latest";

    fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:streamGenerateContent?key=${key}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: contents,
        systemInstruction: systemInstruction,
        generationConfig: {
          temperature: parseFloat(settings.temperature) || 0.7,
          maxOutputTokens: parseInt(settings.maxTokens) || 2048
        }
      }),
      signal
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`Gemini API responded with status ${response.status}`);
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let fullText = "";

        function readStream() {
          reader.read().then(({ done, value }) => {
            if (done || isCancelled) {
              onDone(fullText);
              return;
            }
            buffer += decoder.decode(value, { stream: true });
            
            // Gemini stream returns a JSON array of objects over chunks.
            // A simple way is to find complete JSON objects by balancing brackets,
            // or parsing the stream chunks which look like:
            // [
            //   { "candidates": ... },
            //   { "candidates": ... }
            // ]
            // Or individual line-delimited stream chunks in SSE. Let's do a robust chunk parsing:
            try {
              // Extract text parts by searching for candidate text
              // The API returns stream as text chunk containing JSON updates.
              const matches = [...buffer.matchAll(/"text"\s*:\s*"((?:[^"\\]|\\.)*)"/g)];
              let tempText = "";
              matches.forEach(m => {
                // Decode unicode escapes
                try {
                  const decoded = JSON.parse(`"${m[1]}"`);
                  tempText += decoded;
                } catch (e) {}
              });
              
              if (tempText && tempText.length > fullText.length) {
                fullText = tempText;
                onChunk(fullText);
              }
            } catch (e) {
              // Keep accumulating buffer if incomplete JSON
            }
            
            readStream();
          }).catch(err => {
            if (!isCancelled) onError(err);
          });
        }
        readStream();
      })
      .catch(err => {
        if (!isCancelled) onError(err);
      });
  }

  return { cancel };
}
