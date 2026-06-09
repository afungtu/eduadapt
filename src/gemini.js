// ── AI powered by Google AI Studio ──
const GEMINI_MODELS = [
  "gemini-2.0-flash",       // fastest — primary
  "gemini-2.0-flash-lite",  // lighter/faster fallback
  "gemma-4-31b-it",         // fallback (slower but powerful)
  "gemini-flash-latest",    // last fallback
]

const wait = (ms) => new Promise(r => setTimeout(r, ms))

async function ask(messages) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  let lastError = ""

  // Separate system message from conversation messages
  const systemMsg  = messages.find(m => m.role === "system")
  const chatMsgs   = messages.filter(m => m.role !== "system")

  // Convert to Google AI format
  const contents = chatMsgs.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }))

  const body = {
    contents,
    generationConfig: {
      maxOutputTokens: 2000,
      temperature: 0.5,
      thinkingConfig: { thinkingBudget: 0 }, // disable thinking/reasoning output
    },
  }
  if (systemMsg) {
    body.system_instruction = { parts: [{ text: systemMsg.content }] }
  }

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })

        const data = await response.json()

        if (data.error) {
          console.warn(`[${model}] attempt ${attempt} failed:`, data.error.message)
          lastError = data.error.message
          if (attempt === 1) await wait(1500)
          break
        }

        const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (content) {
          console.log(`Success with model: ${model}`)
          return content
        }

        lastError = "Empty response"
      } catch (err) {
        console.warn(`[${model}] network error:`, err.message)
        lastError = err.message
        if (attempt === 1) await wait(1500)
      }
    }
  }

  throw new Error(`AI unavailable. Last error: ${lastError}. Please try again.`)
}

// ── Strict language rules per course ─────────────────
function getLanguageRule(subject, topic) {
  const s = subject.toLowerCase()

  if (s.includes("intro to programming")) {
    return `LANGUAGE: Python ONLY.
Write beginner-friendly Python code with a comment on every line explaining what it does.
Show expected output in comments. Do NOT use any other language.`
  }

  if (s.includes("data structures")) {
    return `LANGUAGE: Python ONLY.
Implement the data structure using Python classes. Add diagram-style comments showing memory layout.
Do NOT use Java, C++, or any other language. Python only.`
  }

  if (s.includes("algorithms")) {
    return `LANGUAGE: Python ONLY.
Show the algorithm step-by-step in Python. Include Big O analysis in comments and trace the output.
Do NOT use any other language.`
  }

  if (s.includes("web development")) {
    const t = topic.toLowerCase()
    if (t.includes("html")) {
      return `LANGUAGE: HTML ONLY. NO Python. NO JavaScript in the code example.
Write complete HTML markup examples exactly like W3Schools Try-It-Yourself snippets.
If CSS is needed for structure, include it inline or in a <style> tag inside the HTML.`
    }
    if (t.includes("css") || t.includes("flexbox") || t.includes("grid") || t.includes("animation") || t.includes("responsive") || t.includes("variable") || t.includes("font") || t.includes("color") || t.includes("background") || t.includes("typography") || t.includes("box model")) {
      return `LANGUAGE: CSS with HTML context ONLY. NO Python. NO JavaScript.
Show a CSS rule block together with the HTML it applies to, like a W3Schools example.
Label which part is CSS and which is HTML using comments.`
    }
    if (t.includes("react") || t.includes("jsx") || t.includes("hook") || t.includes("component") || t.includes("state") || t.includes("prop")) {
      return `LANGUAGE: JSX/React ONLY. NO Python.
Show a complete working React component with hooks if relevant.
Use modern React (functional components, useState, useEffect).`
    }
    if (t.includes("node") || t.includes("server") || t.includes("backend")) {
      return `LANGUAGE: JavaScript (Node.js) ONLY. NO Python.
Show Node.js server-side code using Express or built-in modules.`
    }
    return `LANGUAGE: JavaScript ONLY. NO Python.
Show complete runnable JavaScript examples exactly like W3Schools Try-It-Yourself snippets.
If HTML context is needed, include it. Do NOT use Python.`
  }

  if (s.includes("cloud")) {
    return `LANGUAGE: CLI commands, YAML, JSON config, or Bash scripts ONLY.
NO Python. NO JavaScript. Use real cloud provider syntax (AWS CLI, kubectl, docker, etc.).
If the topic is purely conceptual with no commands, write: N/A`
  }

  if (s.includes("uml")) {
    return `NO CODE at all. Write N/A for the CODE EXAMPLE section.
Instead, describe the UML notation in plain text. Use ASCII art diagrams where helpful to illustrate relationships.
Example ASCII:
  +-------------+         +-------------+
  |   Student   |-------->|   Course    |
  +-------------+  takes  +-------------+`
  }

  return `LANGUAGE: Choose the most appropriate language for this exact topic. Never default to Python if the subject does not involve Python.`
}

// ── Lesson generation ────────────────────────────────
export async function generateLesson(subject, topic) {
  const langRule = getLanguageRule(subject, topic)

  return ask([{
    role: "user",
    content: `You are a computer science teacher. Teach me about "${topic}" from ${subject}.

Rules:
- No asterisks, no markdown, no bold, no hashtags. Plain text only.
- ${langRule}
- Write real content, not descriptions of what to write.

Use these exact section headers:

INTRODUCTION:
In 2 sentences, explain what ${topic} is and why programmers use it.

KEY POINTS:
- first real fact about ${topic}
- second real fact about ${topic}
- third real fact about ${topic}
- fourth real fact about ${topic}
- fifth real fact about ${topic}

EXPLANATION:
Write three paragraphs explaining ${topic} clearly. Paragraph one defines it. Paragraph two explains how it works with a real example. Paragraph three gives a real-world use case. Separate paragraphs with a blank line.

CODE EXAMPLE:
Write a working ${langRule.includes("Python") ? "Python" : ""} code example with 10 to 15 lines. Put a comment on every line. Show the output at the bottom as comments. If no code applies, write N/A.

MORE EXAMPLES:
Show 2 short code examples of ${topic} with a sentence before each one explaining what it demonstrates.

COMMON MISTAKES:
- Common mistake beginners make with ${topic} and how to fix it.
- Another common mistake and how to fix it.
- A third common mistake and how to fix it.

DID YOU KNOW:
One interesting fact specifically about ${topic} used in real software.

SUMMARY:
Three sentences only. Sentence one: what ${topic} is. Sentence two: the most important rule to remember. Sentence three: what to study next.`,
  }])
}

// Strip markdown symbols from plain text fields
function cleanText(str) {
  return str
    .replace(/\*\*(.*?)\*\*/g, "$1")      // **bold** → bold
    .replace(/\*(.*?)\*/g,     "$1")      // *italic* → italic
    .replace(/`([^`]+)`/g,     "$1")      // `code` → code
    .replace(/#{1,6}\s+/g,     "")        // ## headings → plain
    .replace(/^\s*\*\s*/gm,    "")        // leading * bullets
    .replace(/\s\*\s/g,        " ")       // * used as separator
    .replace(/\*\s*$/gm,       "")        // trailing *
    .replace(/^\s*\*\*\s*$/gm, "")        // lone ** lines
    .trim()
}

export function parseLesson(rawText) {
  const sections = {
    introduction: "", keyPoints: [], explanation: "",
    codeExample: "", moreExamples: "", commonMistakes: "",
    didYouKnow: "", summary: "",
  }

  // If the model thought out loud, grab only content from the last INTRODUCTION: onwards
  const lastIntroIdx = rawText.lastIndexOf("INTRODUCTION:")
  const text = lastIntroIdx >= 0 ? rawText.slice(lastIntroIdx) : rawText

  const introMatch    = text.match(/INTRODUCTION:\s*([\s\S]*?)(?=KEY POINTS:|EXPLANATION:|$)/i)
  const keyMatch      = text.match(/KEY POINTS:\s*([\s\S]*?)(?=EXPLANATION:|CODE EXAMPLE:|$)/i)
  const explainMatch  = text.match(/EXPLANATION:\s*([\s\S]*?)(?=CODE EXAMPLE:|MORE EXAMPLES:|$)/i)
  const codeMatch     = text.match(/CODE EXAMPLE:\s*([\s\S]*?)(?=MORE EXAMPLES:|COMMON MISTAKES:|DID YOU KNOW:|SUMMARY:|$)/i)
  const moreMatch     = text.match(/MORE EXAMPLES:\s*([\s\S]*?)(?=COMMON MISTAKES:|DID YOU KNOW:|SUMMARY:|$)/i)
  const mistakesMatch = text.match(/COMMON MISTAKES:\s*([\s\S]*?)(?=DID YOU KNOW:|SUMMARY:|$)/i)
  const factMatch     = text.match(/DID YOU KNOW:\s*([\s\S]*?)(?=SUMMARY:|$)/i)
  const summaryMatch  = text.match(/SUMMARY:\s*([\s\S]*?)$/i)

  if (introMatch)    sections.introduction   = cleanText(introMatch[1])
  if (keyMatch)      sections.keyPoints      = keyMatch[1].split("\n").map(l => cleanText(l.replace(/^[-*\d.]\s*/, ""))).filter(l => l.length > 2)
  if (explainMatch)  sections.explanation    = cleanText(explainMatch[1])
  if (codeMatch) {
    const code = codeMatch[1].trim()
    sections.codeExample = (code.toLowerCase() === "n/a" || code === "") ? "" : code
  }
  if (moreMatch)     sections.moreExamples   = moreMatch[1].trim()
  if (mistakesMatch) sections.commonMistakes = cleanText(mistakesMatch[1])
  if (factMatch)     sections.didYouKnow     = cleanText(factMatch[1])
  if (summaryMatch)  sections.summary        = cleanText(summaryMatch[1])

  return sections
}

// ── Knowledge Check — quiz from lesson content ───────
export async function generateQuizQuestions(subject, topic, count = 20) {
  return ask([{
    role: "user",
    content: `You are a university exam setter. Generate exactly ${count} multiple-choice questions about "${topic}" from the ${subject} course.

Rules:
- Each question must be about "${topic}" specifically
- 4 options per question (A, B, C, D), only one correct
- Progress from easy to hard
- No repeated questions

Use this format for EVERY question (Q1 through Q${count}):

Q1: [question]
A: [option]
B: [option]
C: [option]
D: [option]
ANSWER: [A or B or C or D]
EXPLAIN: [one sentence why]

Q2: [question]
A: [option]
B: [option]
C: [option]
D: [option]
ANSWER: [A or B or C or D]
EXPLAIN: [one sentence why]

Continue this exact format for all ${count} questions. Output nothing else.`,
  }])
}

export function parseQuizQuestions(rawText) {
  const questions = []
  const blocks = rawText.split(/Q\d+:/i).filter(b => b.trim().length > 0)

  for (const block of blocks) {
    const lines  = block.split("\n").map(l => l.trim()).filter(l => l.length > 0)
    const qText  = lines[0]?.trim() || ""
    const opts   = {}
    let answer   = ""
    let explain  = ""

    for (const line of lines.slice(1)) {
      if (/^A:/i.test(line))       opts.A = line.replace(/^A:\s*/i, "")
      else if (/^B:/i.test(line))  opts.B = line.replace(/^B:\s*/i, "")
      else if (/^C:/i.test(line))  opts.C = line.replace(/^C:\s*/i, "")
      else if (/^D:/i.test(line))  opts.D = line.replace(/^D:\s*/i, "")
      else if (/^ANSWER:/i.test(line)) answer = line.replace(/^ANSWER:\s*/i, "").trim().toUpperCase()[0]
      else if (/^EXPLAIN:/i.test(line)) explain = line.replace(/^EXPLAIN:\s*/i, "")
    }

    if (qText && opts.A && opts.B && opts.C && opts.D && answer) {
      questions.push({
        question: qText,
        options:  [opts.A, opts.B, opts.C, opts.D],
        answer:   ["A","B","C","D"].indexOf(answer),
        explain,
      })
    }
  }

  return questions
}

// ── AI Recommendations ───────────────────────────────
export async function generateRecommendations(studentName, quizResults) {
  const summary = quizResults.map(r => `- ${r.course}: ${r.percentage}% (${r.score}/${r.total})`).join("\n")
  return ask([{
    role: "user",
    content: `You are an AI academic advisor for a computer science student named ${studentName}.

Here are their latest quiz results:
${summary}

Based on this performance data, provide a personalised learning report. Format your response EXACTLY like this:

STRENGTHS:
[2-3 sentences identifying what the student is doing well, referencing specific courses where they scored high]

AREAS TO IMPROVE:
[2-3 sentences identifying courses or concepts the student needs to work on, being encouraging not discouraging]

WEEKLY STUDY PLAN:
- Day 1-2: [Specific recommendation]
- Day 3-4: [Specific recommendation]
- Day 5-6: [Specific recommendation]
- Day 7: [Specific recommendation]

MOTIVATIONAL NOTE:
[1-2 sentences of genuine encouragement personalised to their situation]

Keep the tone warm, professional and encouraging. Do not use markdown symbols like ** or ##.`,
  }])
}

export function parseRecommendations(rawText) {
  const sections = { strengths: "", areasToImprove: "", studyPlan: [], motivationalNote: "" }
  const strengthMatch = rawText.match(/STRENGTHS:\s*([\s\S]*?)(?=AREAS TO IMPROVE:|$)/i)
  const areasMatch    = rawText.match(/AREAS TO IMPROVE:\s*([\s\S]*?)(?=WEEKLY STUDY PLAN:|$)/i)
  const planMatch     = rawText.match(/WEEKLY STUDY PLAN:\s*([\s\S]*?)(?=MOTIVATIONAL NOTE:|$)/i)
  const moteMatch     = rawText.match(/MOTIVATIONAL NOTE:\s*([\s\S]*?)$/i)
  if (strengthMatch) sections.strengths        = strengthMatch[1].trim()
  if (areasMatch)    sections.areasToImprove   = areasMatch[1].trim()
  if (planMatch)     sections.studyPlan        = planMatch[1].split("\n").map(l => l.replace(/^[-*]\s*/, "").trim()).filter(l => l.length > 0)
  if (moteMatch)     sections.motivationalNote = moteMatch[1].trim()
  return sections
}

// ── AI Chat Tutor ────────────────────────────────────
export async function chatWithTutor(history, newMessage) {
  const messages = [
    {
      role: "system",
      content: `You are EduAdapt AI, a friendly and warm computer science tutor for university students. You have a fun, encouraging personality.

When students greet you or ask casual questions like "how are you", respond naturally and warmly like a real person would. Keep it short and friendly.

For computer science questions, you help with these courses: Intro to Programming, Data Structures, Algorithms and Complexity, Cloud Computing, Introduction to UML, and Web Development.

Rules:
- Be warm, friendly and encouraging at all times
- For greetings and small talk, respond naturally in 1-2 sentences then invite them to ask a CS question
- For CS questions, give clear helpful explanations with examples
- If asked something completely unrelated to CS (like sports or cooking), kindly say that is outside your area but you are happy to help with CS topics
- Never use markdown symbols like ** or ## in your responses
- Keep responses concise and easy to understand`,
    },
    ...history.map(m => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text,
    })),
    { role: "user", content: newMessage },
  ]
  return ask(messages)
}
