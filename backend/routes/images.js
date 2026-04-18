import express from 'express';

const router = express.Router();
function buildPollinationsUrl(prompt, options = {}) {
  const {
    width = 1200,
    height = 675,
    seed = Math.floor(Math.random() * 999999),
    model = 'flux',
    nologo = true,
  } = options;
  const encoded = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&seed=${seed}&model=${model}&nologo=true&safe=true`;
}
// ── Generate image prompt from thread topic ───────────────────
function buildImagePrompt(topic, style = 'tech') {
  const styleMap = {
    tech: `minimalist tech illustration, dark background, neon ${['cyan', 'blue', 'purple', 'green'][Math.floor(Math.random() * 4)]} accents, circuit patterns, futuristic, clean, professional, 16:9`,
    gaming: `epic gaming artwork, dark moody atmosphere, dramatic lighting, neon colors, cinematic, high quality, 16:9`,
    cyber: `cyberpunk aesthetic, neon city, rain, dark atmosphere, glowing elements, digital art, 16:9`,
    minimal: `minimal flat design, tech theme, bold typography space, gradient background dark, modern, professional, 16:9`,
  };

  const styleDesc = styleMap[style] || styleMap.tech;
  return `${topic}, ${styleDesc}, Twitter header image, social media optimized`;
}

// ── POST /api/images/generate ─────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const { topic, style = 'tech', customPrompt } = req.body;

    if (!topic && !customPrompt) {
      return res.status(400).json({ error: 'topic or customPrompt required' });
    }

    const prompt = customPrompt || buildImagePrompt(topic, style);
    const seed = Math.floor(Math.random() * 999999);

    // Generate 3 variations
    
    
    const baseSeed = Math.floor(Math.random() * 999999);
    const variations = [
  { id: 1, url: buildPollinationsUrl(prompt, { seed: baseSeed,     model: 'flux' }), style: 'Variation 1' },
  { id: 2, url: buildPollinationsUrl(prompt, { seed: baseSeed + 1, model: 'flux' }), style: 'Variation 2' },
  { id: 3, url: buildPollinationsUrl(prompt, { seed: baseSeed + 2, model: 'flux' }), style: 'Variation 3' },
];
return res.json({ prompt, topic, style, variations, primaryUrl: variations[0].url });
    res.json({
      prompt,
      topic,
      style,
      variations,
      primaryUrl: variations[0].url,
      generator: 'Pollinations AI (free)',
    });
  } catch (err) {
    console.error('Image generation error:', err);
    // After
if (!res.headersSent) {
  return res.status(500).json({ error: err.message });
}
  }
});

// ── POST /api/images/styles ───────────────────────────────────
router.get('/styles', (_req, res) => {
  res.json({
    styles: [
      { id: 'tech', name: 'Tech Minimal', description: 'Clean, minimal, circuit patterns, neon accents' },
      { id: 'gaming', name: 'Gaming Epic', description: 'Dramatic, cinematic gaming artwork' },
      { id: 'cyber', name: 'Cyberpunk', description: 'Neon city, rain, dark atmosphere' },
      { id: 'minimal', name: 'Flat Minimal', description: 'Bold, clean, gradient backgrounds' },
    ],
  });
});

export default router;
