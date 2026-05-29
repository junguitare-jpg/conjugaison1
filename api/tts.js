export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { text } = req.body;
    if (!text) {
        return res.status(400).json({ error: 'テキストがありません' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    const payload = {
        contents: [{
            parts: [{ text: `"${text}" をフランス語として自然な速さで読んでください。` }]
        }],
        generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } }
            }
        },
        model: "gemini-2.5-flash-preview-tts"
    };

    try {
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!geminiRes.ok) {
            throw new Error('Gemini API request failed');
        }

        const data = await geminiRes.json();

        let audioBase64 = null;
        if (data.candidates && data.candidates.length > 0 && data.candidates[0].content.parts.length > 0) {
             const part = data.candidates[0].content.parts[0];
             if (part.inlineData && part.inlineData.data) {
                 audioBase64 = part.inlineData.data;
             }
        }

        if (!audioBase64) {
             return res.status(500).json({ error: '音声データが取得できませんでした' });
        }

        return res.status(200).json({ audioContent: audioBase64 });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'サーバー内部エラーが発生しました' });
    }
}