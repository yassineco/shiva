import { Request, Response } from 'express';

export async function handleAiAsk(req: Request, res: Response) {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    // Appel à l'API OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 800,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API Error:', errorData);
      return res.status(response.status).json({ 
        error: 'Erreur lors de l\'appel à OpenAI',
        details: errorData 
      });
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      return res.status(500).json({ error: 'Réponse invalide de OpenAI' });
    }

    const aiResponse = {
      content: data.choices[0].message.content,
      usage: data.usage,
      model: data.model
    };

    res.json(aiResponse);

  } catch (error) {
    console.error('Erreur dans handleAiAsk:', error);
    res.status(500).json({ 
      error: 'Erreur interne du serveur',
      message: error instanceof Error ? error.message : 'Erreur inconnue'
    });
  }
}