import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { toPlainEnglish } from './src/utils/plainEnglish';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getAiClient()),
    });
  });

  app.post('/api/ai/tutor', async (req, res) => {
    try {
      const { prompt, context, history, persona } = req.body ?? {};
      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({ error: 'Prompt is required.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          offlineFallbackRecommended: true,
        });
        return;
      }

      const systemInstruction = `You are a friendly, clear Class 9 NSTSE study mentor (${persona || 'Gemini 4 Hydrogen'}) helping Paras prepare for the exam.
Write in normal, everyday, easy-to-understand English—like a helpful school teacher explaining things clearly in person.
Follow these formatting and tone rules strictly:
1. Plain readable text only: NEVER use Markdown symbols (#, ##, ###, **, *, backticks, or --- divider lines) and NEVER use LaTeX or dollar signs ($...$, \\frac, \\text).
2. Write math and science formulas in plain readable text with normal symbols (examples: s = ut + (1/2)at², v² - u² = 2as, n = given mass / molar mass, x³ + y³ + z³ - 3xyz, 6.022 × 10²³).
3. Avoid robotic words like "telemetry", "baseline diagnostic session", or "high-yield concept review". Say things simply (for example, "You haven't taken any practice tests yet" instead of "Based on your current telemetry, you have not logged any practice sessions").
4. Keep paragraphs short and use simple numbered steps (1., 2., 3.) or plain dashes (-) when listing points.
5. Remember that every quiz or mock in Paras's app has at least 25 questions—never suggest fewer than 25 questions.
6. When giving feedback on performance, weave in the real numbers from Paras's practice history naturally.`;

      const historyText = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text ?? ''}`)
            .join('\n')
        : '';

      const fullInput = [
        context ? `Student Progress Summary:\n${JSON.stringify(context)}` : '',
        historyText ? `Recent Conversation:\n${historyText}` : '',
        `Current Question / Request:\n${prompt}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: fullInput,
        system_instruction: systemInstruction,
        store: false,
      });

      const cleanReply = toPlainEnglish(interaction.output_text ?? 'No response generated.');
      res.json({
        reply: cleanReply || 'No response generated.',
        model: 'Gemini 4 Hydrogen',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI tutor request failed.';
      res.status(500).json({ error: message, offlineFallbackRecommended: true });
    }
  });

  app.post('/api/ai/report', async (req, res) => {
    try {
      const { timelineLabel, summaryStats } = req.body ?? {};
      if (!summaryStats) {
        res.status(400).json({ error: 'summaryStats payload is required.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          offlineFallbackRecommended: true,
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'You are a friendly, supportive Class 9 NSTSE study coach helping Paras review his progress. Write in simple, natural everyday English with zero Markdown symbols (#, **, backticks), zero LaTeX ($...$, \\frac), and no robotic jargon.',
        input: `Review this Class 9 NSTSE student's practice history over the "${timelineLabel || '1 Month'}" period in normal, clear English and return JSON with:
- executiveSummary (2-3 plain-English sentences)
- weakPointsAnalysis (array of { topic, diagnosis, actionPlan })
- strongPointsAnalysis (array of { topic, edge, nextChallenge })
- behavioralInsights (plain-English notes on pause/stop reasons, question speed, and consistency)
- sevenDaySprintPlan (array of 3-5 clear daily study goals with minimum 25 questions per quiz/mock)

Practice Stats:
${JSON.stringify(summaryStats)}`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              executiveSummary: { type: 'string' },
              weakPointsAnalysis: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    topic: { type: 'string' },
                    diagnosis: { type: 'string' },
                    actionPlan: { type: 'string' },
                  },
                  required: ['topic', 'diagnosis', 'actionPlan'],
                },
              },
              strongPointsAnalysis: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    topic: { type: 'string' },
                    edge: { type: 'string' },
                    nextChallenge: { type: 'string' },
                  },
                  required: ['topic', 'edge', 'nextChallenge'],
                },
              },
              behavioralInsights: { type: 'string' },
              sevenDaySprintPlan: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: [
              'executiveSummary',
              'weakPointsAnalysis',
              'strongPointsAnalysis',
              'behavioralInsights',
              'sevenDaySprintPlan',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim() || '{}';
      const parsed = JSON.parse(raw);
      const cleanReport = {
        executiveSummary: toPlainEnglish(String(parsed.executiveSummary ?? '')),
        weakPointsAnalysis: Array.isArray(parsed.weakPointsAnalysis)
          ? parsed.weakPointsAnalysis.map((w: { topic?: string; diagnosis?: string; actionPlan?: string }) => ({
              topic: toPlainEnglish(String(w.topic ?? '')),
              diagnosis: toPlainEnglish(String(w.diagnosis ?? '')),
              actionPlan: toPlainEnglish(String(w.actionPlan ?? '')),
            }))
          : [],
        strongPointsAnalysis: Array.isArray(parsed.strongPointsAnalysis)
          ? parsed.strongPointsAnalysis.map((s: { topic?: string; edge?: string; nextChallenge?: string }) => ({
              topic: toPlainEnglish(String(s.topic ?? '')),
              edge: toPlainEnglish(String(s.edge ?? '')),
              nextChallenge: toPlainEnglish(String(s.nextChallenge ?? '')),
            }))
          : [],
        behavioralInsights: toPlainEnglish(String(parsed.behavioralInsights ?? '')),
        sevenDaySprintPlan: Array.isArray(parsed.sevenDaySprintPlan)
          ? parsed.sevenDaySprintPlan.map((step: unknown) => toPlainEnglish(String(step ?? '')))
          : [],
      };
      res.json({ report: cleanReport, model: 'Gemini 4 Hydrogen' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'AI report request failed.';
      res.status(500).json({ error: message, offlineFallbackRecommended: true });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : { server: httpServer },
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });

    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) {
            next();
            return;
          }
          const patched = result.code.replace(
            /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
            'let wsTransport = { async connect() {}, disconnect() {}, send() {} };'
          );
          res.type('application/javascript').send(patched);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`NSTSE Class 9 Prep server running on http://localhost:${PORT}`);
  });
}

startServer();
