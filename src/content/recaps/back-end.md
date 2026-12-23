## http
- O cliente envia método, caminho e cabeçalhos. O servidor responde com status, cabeçalhos e, em geral, um corpo.
- O status importa: não responda 200 para tudo.
- O servidor não inicia a conversa. Para avisos contínuos, use SSE ou WebSocket. E use sempre HTTPS.
