export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }
  try {
    const { hwImg, ansImg, title } = await req.json();
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `あなたは日本の学習塾の採点AIです。宿題の問題画像と生徒の手書き回答画像を比較して採点します。必ずJSONのみで返答（前後にテキスト不要）：{"score":整数(0〜100),"feedback":"日本語で2〜3文のフィードバック","detail":"各問の正誤メモ"}`,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: `「${title}」の採点。1枚目=問題、2枚目=生徒の手書き回答` },
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: hwImg } },
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: ansImg } },
          ],
        }],
      }),
    });
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
