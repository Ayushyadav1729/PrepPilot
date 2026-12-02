import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Groq, { toFile } from 'groq-sdk';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const GROQ_MODEL =
    process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured.');
  }

  return new Groq({ apiKey });
}

async function generateGroqJson<T>(
    systemPrompt: string,
    userPrompt: string
): Promise<T> {
  const groq = getGroqClient();

  const completion = await groq.chat.completions.create({
    model: GROQ_MODEL,
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content:
            systemPrompt +
            '\nReturn only a valid JSON object. Do not use Markdown or code fences.',
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ],
    response_format: {
      type: 'json_object',
    },
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error('Groq returned an empty response.');
  }

  try {
    return JSON.parse(content) as T;
  } catch {
    throw new Error('Groq returned invalid JSON.');
  }
}

function handleAIError(res: express.Response, err: unknown) {
  const error = err as {
    status?: number;
    message?: string;
  };

  console.error('[Groq API Error]', err);

  if (error.status === 401) {
    return res.status(401).json({
      error: 'Invalid Groq API key. Check your GROQ_API_KEY in .env.',
    });
  }

  if (error.status === 429) {
    return res.status(429).json({
      error: 'Groq rate limit or quota exceeded. Please try again later.',
    });
  }

  if (error.status === 400) {
    return res.status(400).json({
      error: 'Groq rejected the request. Check the model and request format.',
    });
  }

  return res.status(500).json({
    error: 'AI service is temporarily unavailable. Please try again.',
  });
}
async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/test-groq', async (_req, res) => {
    try {
      const result = await generateGroqJson<{
        message: string;
        provider: string;
      }>(
          'You are a test assistant.',
          'Return JSON with message set to "Groq connected successfully" and provider set to "Groq".'
      );

      res.json(result);
    } catch (err) {
      handleAIError(res, err);
    }
  });


app.post('/api/interview/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType } = req.body as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return res.status(400).json({
        error: 'Audio recording is required.',
      });
    }

    const allowedMimeTypes = [
      'audio/webm',
      'audio/mp4',
      'audio/ogg',
      'audio/wav',
    ];

    if (!allowedMimeTypes.includes(mimeType ?? '')) {
      return res.status(400).json({
        error: 'Unsupported audio format.',
      });
    }

    const audioBuffer = Buffer.from(audioBase64, 'base64');

    if (!audioBuffer.length || audioBuffer.length > 7 * 1024 * 1024) {
      return res.status(400).json({
        error: 'Audio must be non-empty and smaller than 7 MB.',
      });
    }

    const extension = mimeType === 'audio/webm'
      ? 'webm'
      : mimeType === 'audio/mp4'
        ? 'mp4'
        : mimeType === 'audio/ogg'
          ? 'ogg'
          : 'wav';

    const groq = getGroqClient();

    const transcription = await groq.audio.transcriptions.create({
      file: await toFile(audioBuffer, `recording.${extension}`),
      model: 'whisper-large-v3-turbo',
      language: 'en',
      response_format: 'json',
      temperature: 0,
    });

    res.json({
      text: transcription.text,
    });
  } catch (err) {
    handleAIError(res, err);
  }
});

  app.post('/api/roadmap/generate', async (req, res) => {
    try {
      const {
        topic,
        currentLevel,
        durationWeeks,
        dailyHours,
        additionalContext,
      } = req.body as {
        topic: string;
        currentLevel: string;
        durationWeeks: number;
        dailyHours: number;
        additionalContext?: string;
      };

      // 1. Validate user input
      if (
          typeof topic !== 'string' ||
          !topic.trim() ||
          !['Beginner', 'Intermediate', 'Advanced'].includes(currentLevel) ||
          !Number.isInteger(Number(durationWeeks)) ||
          Number(durationWeeks) < 1 ||
          Number(durationWeeks) > 52 ||
          !Number.isFinite(Number(dailyHours)) ||
          Number(dailyHours) <= 0 ||
          Number(dailyHours) > 12
      ) {
        return res.status(400).json({
          error: 'Please provide valid roadmap configuration.',
        });
      }

      // 2. Generate roadmap using Groq
      const result = await generateGroqJson<{
        title: string;
        description: string;
        phases: Array<{
          title: string;
          duration: string;
          topics: Array<{
            title: string;
            description: string;
          }>;
          skills: string[];
          project: string;
          projectDescription: string;
          resources: Array<{
            title: string;
            type: 'documentation' | 'website' | 'video' | 'article';
            url: string;
            description: string;
          }>;
        }>;
      }>(
          `You are an expert technical career mentor and curriculum designer.

Create practical, realistic, personalized learning roadmaps.
Adapt the depth and difficulty to the learner's current level.
Divide the roadmap into logical phases that fit the requested duration.
Include hands-on projects and useful learning resources.

Return JSON with this exact structure:
{
  "title": "Roadmap title",
  "description": "Short roadmap overview",
  "phases": [
    {
      "title": "Phase title",
      "duration": "Week 1-2",
      "topics": [
        {
          "title": "Topic name",
          "description": "What the learner will study"
        }
      ],
      "skills": ["Skill 1", "Skill 2"],
      "project": "Project name",
      "projectDescription": "Project details",
      "resources": [
        {
          "title": "Resource name",
          "type": "documentation",
          "url": "https://example.com",
          "description": "Why this resource is useful"
        }
      ]
    }
  ]
}

Rules:
- Return valid JSON only.
- Generate 2 to 8 phases.
- Every phase must contain 2 to 6 topics.
- Every phase must contain at least one practical project.
- Provide 1 to 3 relevant resources per phase.
- Use real, well-known learning resource URLs.
- Do not invent URLs.
- Keep the roadmap achievable within the requested duration.`,
          `Create a personalized learning roadmap.

Topic: ${topic.trim()}
Current level: ${currentLevel}
Total duration: ${durationWeeks} weeks
Daily study time: ${dailyHours} hours
Additional context: ${additionalContext?.trim() || 'Not provided'}

Make the phases progressive and distribute the available weeks
across all phases. Ensure the roadmap matches the learner's level.`
      );

      // 3. Validate AI response
      if (
          !result.title ||
          !Array.isArray(result.phases) ||
          result.phases.length < 2 ||
          result.phases.length > 8
      ) {
        throw new Error('Groq returned an invalid roadmap structure.');
      }

      // 4. Normalize AI response for frontend
      const phases = result.phases.map((phase, index) => ({
        id: `phase-${index + 1}`,
        number: String(index + 1).padStart(2, '0'),
        title: phase.title,
        duration: phase.duration,
        status: index === 0 ? 'in_progress' as const : 'upcoming' as const,
        progressPct: 0,
        topics: (phase.topics || []).map((item, topicIndex) => ({
          id: `phase-${index + 1}-topic-${topicIndex + 1}`,
          title: item.title,
          description: item.description,
          completed: false,
        })),
        skills: phase.skills || [],
        project: phase.project,
        projectDescription: phase.projectDescription,
        resourceCategory: topic.trim(),
        resources: (phase.resources || []).map((resource, resourceIndex) => ({
          id: `phase-${index + 1}-resource-${resourceIndex + 1}`,
          ...resource,
        })),
      }));

      res.json({
        title: result.title,
        description: result.description,
        config: {
          topic: topic.trim(),
          currentLevel,
          durationWeeks: Number(durationWeeks),
          dailyHours: Number(dailyHours),
          additionalContext: additionalContext?.trim() || '',
        },
        phases,
      });

    } catch (err) {
      handleAIError(res, err);
    }
  });


  app.post('/api/interview/generate', async (req, res) => {
    try {
      const {
        role,
        category,
        difficulty,
        experienceLevel,
        questionCount,
      } = req.body as {
        role: string;
        category: string;
        difficulty: string;
        experienceLevel: string;
        questionCount: number;
      };

      const count = Math.min(
          Math.max(Number(questionCount) || 5, 1),
          10
      );

      const result = await generateGroqJson<{
        questions: Array<{
          shortLabel: string;
          topic: string;
          prompt: string;
          guidance: string;
          rubricFocus: string;
          weight: number;
        }>;
      }>(
          `You are a senior software engineering hiring panelist
       at a leading technology company.

       Generate realistic, rigorous and unambiguous interview
       questions. Return exactly the requested number of questions.
       Ensure all question weights are integers and sum to 100.
       Do not invent irrelevant or repetitive questions.

       Return JSON in this structure:
       {
         "questions": [
           {
             "shortLabel": "2-4 words",
             "topic": "Topic name",
             "prompt": "Full interview question",
             "guidance": "One sentence explaining what to cover",
             "rubricFocus": "What a strong answer demonstrates",
             "weight": 20
           }
         ]
       }`,

          `Generate ${count} realistic ${category} interview questions.

       Candidate role: ${role}
       Difficulty: ${difficulty}
       Experience level: ${experienceLevel}

       Requirements:
       - shortLabel: 2-4 words for progress sidebar
       - topic: concise topic name
       - prompt: complete interview question
       - guidance: one-sentence clarification
       - rubricFocus: what a strong answer demonstrates
       - weight: integer percentage; all weights must sum to 100`
      );

      if (
          !Array.isArray(result.questions) ||
          result.questions.length !== count
      ) {
        throw new Error('Groq returned an unexpected question count.');
      }

      res.json(result);

    } catch (err) {
      handleAIError(res, err);
    }
  });


  app.post('/api/interview/evaluate', async (req, res) => {
    try {
      const {
        role,
        category,
        difficulty,
        experienceLevel,
        questions,
        answers,
      } = req.body as {
        role: string;
        category: string;
        difficulty: string;
        experienceLevel: string;
        questions: Array<{
          id: string;
          shortLabel: string;
          topic: string;
          prompt: string;
          weight: number;
        }>;
        answers: Record<string, string>;
      };

      if (!Array.isArray(questions) || !questions.length) {
        return res.status(400).json({
          error: 'Interview questions are required.',
        });
      }

      const transcript = questions
          .map((q, idx) => {
            const answer = (answers?.[q.id] ?? '').trim();

            return `Q${idx + 1} (${q.shortLabel} — ${q.topic}, Weight ${q.weight}%):
Question: ${q.prompt}
Candidate Answer: ${answer || '[No answer submitted]'}`;
          })
          .join('\n\n---\n\n');

      const result = await generateGroqJson<{
        overallScore: number;
        passed: boolean;
        percentileRank: string;
        summaryCritique: string;
        competencies: {
          correctness: number;
          relevance: number;
          clarity: number;
          communication: number;
          technicalDepth: number;
          problemSolving: number;
        };
        strengths: string[];
        improvements: string[];
        nextSteps: string[];
        questionBreakdown: Array<{
          code: string;
          topic: string;
          feedback: string;
          score: number;
        }>;
      }>(
          `You are a strict but fair technical interview evaluator.

       Evaluate only the candidate's submitted answers.
       Do not assume knowledge that the candidate has not demonstrated.
       Unanswered questions must receive a score of 0.

       Scoring rules:
       - All scores must be integers from 0 to 100.
       - overallScore should reflect the weighted quality of answers.
       - passed should be true only if overallScore is at least 60.
       - Competency scores must be evidence-based.
       - Give specific and actionable feedback.
       - Do not invent candidate achievements.
       - percentileRank must be a qualitative estimate, not a
         statistically verified percentile.

       Return valid JSON with these fields:
       overallScore, passed, percentileRank, summaryCritique,
       competencies, strengths, improvements, nextSteps,
       questionBreakdown.`,

          `Evaluate this mock interview.

       Candidate role: ${role}
       Interview category: ${category}
       Difficulty: ${difficulty}
       Experience: ${experienceLevel}

       Interview transcript:
       ${transcript}

       Return:
       - overallScore: integer 0-100
       - passed: boolean
       - percentileRank: qualitative estimate with a clear caveat
       - summaryCritique: concise overall assessment
       - competencies: correctness, relevance, clarity,
         communication, technicalDepth, problemSolving
       - strengths: array of specific strengths
       - improvements: array of areas to improve
       - nextSteps: actionable preparation steps
       - questionBreakdown: one item per question containing
         code, topic, feedback and score (0-100)`
      );

      if (
          !result.competencies ||
          !Array.isArray(result.questionBreakdown) ||
          result.questionBreakdown.length !== questions.length
      ) {
        throw new Error('Groq returned an incomplete evaluation.');
      }

      res.json(result);

    } catch (err) {
      handleAIError(res, err);
    }
  });


  app.post('/api/resume/analyze', async (req, res) => {
    try {
      const {
        fileName,
        targetRole,
        resumeText,
        pdfBase64,
      } = req.body as {
        fileName: string;
        targetRole: string;
        resumeText?: string;
        pdfBase64?: string;
      };

      if (!resumeText?.trim() && !pdfBase64) {
        return res.status(400).json({
          error: 'Please upload a valid resume.',
        });
      }

      // Extract text from PDF when provided
      let extractedText = resumeText?.trim() || '';

      if (pdfBase64) {
        const pdfBuffer = Buffer.from(pdfBase64, 'base64');

        const pdf = await getDocument({
          data: new Uint8Array(pdfBuffer),
        }).promise;

        const textPages: string[] = [];

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();

          const pageText = content.items
              .map((item) => ('str' in item ? item.str : ''))
              .join(' ');

          textPages.push(pageText);
        }

        extractedText = [
          extractedText,
          textPages.join('\n\n'),
        ].filter(Boolean).join('\n\n');


      }

      if (!extractedText.trim()) {
        return res.status(400).json({
          error: 'Could not extract text from the resume. Please try another PDF.',
        });
      }
      // Remove invalid control characters from extracted PDF text
      const safeExtractedText = extractedText
          .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
          .trim();

      const result = await generateGroqJson<{
        atsScore: number;
        summary: string;
        keywordMatchPct: number;
        keywordsMatchedCount: number;
        keywordsTotalCount: number;
        impactMetricsPct: number;
        formattingPct: number;
        actionVerbsPct: number;
        weakBulletsCount: number;
        matchedKeywords: string[];
        missingKeywords: string[];
        suggestions: Array<{
          label: string;
          before?: string;
          after?: string;
          advice: string;
        }>;
        formattingAudit: Array<{
          status: string;
          message: string;
        }>;
      }>(
          `You are a technical recruiter and ATS parsing specialist
       for software engineering roles.

       Analyze resumes accurately and constructively.
       Never invent skills, achievements, metrics or experience.
       Base every observation on the resume text provided.

       All percentage scores must be integers from 0 to 100.
       Return valid JSON only with the requested fields.`,

          `Analyze this resume against the target role: "${targetRole}".

       File name: ${fileName}

       RESUME TEXT:
       ${safeExtractedText}

       Provide a realistic ATS compatibility and engineering
       impact audit.

       Required response fields:
       - atsScore: overall integer 0-100
       - summary: concise 2-sentence assessment
       - keywordMatchPct: integer 0-100
       - keywordsMatchedCount: integer
       - keywordsTotalCount: integer
       - impactMetricsPct: integer 0-100
       - formattingPct: integer 0-100
       - actionVerbsPct: integer 0-100
       - weakBulletsCount: integer
       - matchedKeywords: array of 6-14 matched skills/technologies
       - missingKeywords: array of 3-6 relevant missing keywords
       - suggestions: array of 2-3 specific improvement cards
         with label, before, after and advice
       - formattingAudit: array of 3-4 items with status
         ("pass" or "warn") and message

       Evaluate the resume only against the target role.
       Do not claim that this is an actual ATS vendor score.`
      );

      res.json(result);

    } catch (err) {
      handleAIError(res, err);
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PrepPilot AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
