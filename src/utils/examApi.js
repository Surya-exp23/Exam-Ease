const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

async function postJson(path, payload) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'The ExamEase backend request failed.');
  }

  return response.json();
}

export async function simplifyQuestions(examText) {
  try {
    const data = await postJson('/api/generate', { text: examText });
    if (!Array.isArray(data.questions)) {
      throw new Error('Invalid response structure from backend');
    }

    return data.questions.map((q, index) => ({
      id: index + 1,
      originalQuestion: q.originalQuestion || '',
      simplifiedQuestion: q.simplifiedQuestion || '',
      type: q.type || 'subjective',
      options: q.options || [],
      marks: q.marks || null,
      correctAnswer: q.correctAnswer || null,
    }));
  } catch (error) {
    throw new Error(`Failed to generate questions. Is the Python backend running? ${error.message}`);
  }
}

export async function translateText(text, targetLang) {
  const languageNames = {
    hi: 'Hindi', es: 'Spanish', fr: 'French', de: 'German',
    ta: 'Tamil', te: 'Telugu', bn: 'Bengali', mr: 'Marathi',
    gu: 'Gujarati', kn: 'Kannada', ml: 'Malayalam', pa: 'Punjabi',
    ur: 'Urdu', ar: 'Arabic', zh: 'Chinese', ja: 'Japanese',
    ko: 'Korean', pt: 'Portuguese', ru: 'Russian',
  };

  try {
    const data = await postJson('/api/translate', {
      text,
      targetLanguage: languageNames[targetLang] || targetLang,
    });
    return data.translatedText?.trim() || text;
  } catch {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`,
    );
    const data = await response.json();
    return data.responseData?.translatedText || text;
  }
}

export async function simplifyFurther(text) {
  try {
    const data = await postJson('/api/simplify', { text });
    return data.simplifiedText || text;
  } catch (error) {
    throw new Error(`Failed to simplify. ${error.message}`);
  }
}
