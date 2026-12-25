## Socket.IO: quem recebe

| Chamada no servidor | Recebe |
| --- | --- |
| `socket.emit(e, d)` | Esta conexão |
| `socket.broadcast.emit(e, d)` | Todos, menos esta |
| `io.emit(e, d)` | Todos |
| `io.to("sala").emit(e, d)` | A sala |
| `socket.to("sala").emit(e, d)` | A sala, menos esta |
| `io.to("a").to("b").emit(e, d)` | Quem está em **a ou b**, uma vez |
| `io.to("a").except("b").emit(e, d)` | Está em a, e não em b |
| `io.of("/admin").emit(e, d)` | O namespace |
| `io.local.emit(e, d)` | Só neste servidor |
| `io.volatile.emit(e, d)` | Quem estiver pronto; senão, descarta |
| `await socket.timeout(5000).emitWithAck(e, d)` | Espera resposta |

## Socket.IO: opções

| Servidor | Padrão |
| --- | --- |
| `pingInterval` / `pingTimeout` | 25000 / 20000 |
| `maxHttpBufferSize` | 1 MB |
| `connectionStateRecovery` | Desligada |

| Cliente | Para quê |
| --- | --- |
| `auth` | Enviar o token |
| `transports: ["websocket"]` | Pular o long polling |
| `reconnectionDelayMax` | A espera máxima |
| `autoConnect: false` | Conectar só com `socket.connect()` |

## ws

| Quero | Código |
| --- | --- |
| Servidor | `new WebSocketServer({ port, maxPayload })` |
| Enviar | `socket.send(texto)` |
| Encerrar com educação | `socket.close(1000, "tchau")` |
| Cortar já | `socket.terminate()` |
| Está aberto? | `socket.readyState === WebSocket.OPEN` |
| Quanto está preso | `socket.bufferedAmount` |

## Códigos de fechamento

| Código | Significa |
| --- | --- |
| 1000 | Fim normal |
| 1001 | Página fechada ou servidor saindo |
| 1006 | Caiu sem se despedir |
| 1008 | Violou uma regra |
| 1009 | Mensagem grande demais |
| 1011 | Erro no servidor |
| 1012 | Servidor reiniciando |
| 4000–4999 | Livres para a sua aplicação |

## Testar no terminal

```bash
npx wscat -c wss://loja.exemplo/chat -H "Origin: https://loja.exemplo"
```

## Antes de ir para produção

- [ ] `wss` e origem conferida
- [ ] Autenticação no handshake e permissão por sala
- [ ] Limite de tamanho, de ritmo e de conexões
- [ ] Heartbeat menor que o tempo do proxy
- [ ] Reconexão com sorteio e recuperação pelo último id
- [ ] Testado com **duas** instâncias
- [ ] Teto de `bufferedAmount`
- [ ] Alerta de queda de conexões
