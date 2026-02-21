const MODEL = 'google/gemini-2.5-flash-lite';
const AI_GATEWAY_URL = 'https://ai-gateway.vercel.sh/v1/ai/chat/completions';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body ?? {};

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'A prompt string is required.' });
  }

  const apiKey = process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error:
        'Missing AI_GATEWAY_API_KEY environment variable. Add it in Vercel project settings.',
    });
  }

  try {
    const gatewayResponse = await fetch(AI_GATEWAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert pixel-art prompt writer for Game Boy and GB Studio workflows. Return one concise improved prompt that preserves strict 4-color GB style constraints.',
          },
          {
            role: 'user',
            content: `Rewrite this sprite prompt to be clearer and production-ready for image generation:\n\n${prompt}`,
          },
        ],
        temperature: 0.7,
      }),
    });

    const data = await gatewayResponse.json();

    if (!gatewayResponse.ok) {
      return res.status(gatewayResponse.status).json({
        error: data?.error?.message || 'AI Gateway request failed',
      });
    }

    const refinedPrompt = data?.choices?.[0]?.message?.content?.trim();

    if (!refinedPrompt) {
      return res.status(502).json({ error: 'No refined prompt returned by model.' });
    }

    return res.status(200).json({ refinedPrompt, model: MODEL });
  } catch (error) {
    return res.status(500).json({ error: `Unexpected server error: ${error.message}` });
  }
}
