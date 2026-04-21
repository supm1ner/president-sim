const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

export async function askAiAdvisor({ apiKey, model, gameState, question }) {
  if (!apiKey) throw new Error('API ключ не указан. Добавьте его в Настройках.');

  const systemPrompt = `Ты — опытный политический советник президента. Отвечай кратко (2-3 предложения), по делу, на русском языке. Используй данные о состоянии страны для конкретных советов.`;

  const context = `
Текущее состояние страны:
- Месяц: ${gameState.month}
- Казна: ${gameState.treasury}$
- Экономика: ${gameState.economy}/100
- Рейтинг президента: ${gameState.approval}/100
- Оппозиция: ${gameState.opposition}/100
- Принятых законов: ${gameState.adoptedLaws.length}
- Предприятий: ${gameState.builtEnterprises.length}
- Министров: ${gameState.ministers.length}
`.trim();

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'President Simulator',
    },
    body: JSON.stringify({
      model: model || 'openai/gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: `${context}\n\nВопрос: ${question}` },
      ],
      max_tokens: 200,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Ошибка API: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || 'Советник не ответил.';
}

export const AI_MODELS = [
  { id: 'openai/gpt-4o-mini',          name: 'GPT-4o Mini (быстрый)' },
  { id: 'openai/gpt-4o',               name: 'GPT-4o (умный)' },
  { id: 'anthropic/claude-3-haiku',    name: 'Claude 3 Haiku' },
  { id: 'google/gemini-flash-1.5',     name: 'Gemini Flash 1.5' },
  { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B (бесплатно)' },
];
