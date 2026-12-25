> [!definicao]
>
> **Presença** é saber se alguém está online, ausente ou offline. Com abas, celulares e quedas de rede, é uma **estimativa**.

> [!analogia] Luz acesa na janela
>
> Você acha que o vizinho está em casa porque há luz. Se há luz em **qualquer** cômodo, ele está. Se todas apagam por dois segundos, foi só um pico de energia, e não uma mudança.

## Uma pessoa, várias conexões

```animacao
online-se-houver-uma
```

```text
usuário 42 → { aba-1, aba-2, celular }   online
fecha a aba-1 → { aba-2, celular }       continua online
o conjunto esvaziou                      offline
```

## No Redis, com validade

Se o servidor morrer, ninguém roda o código de saída. Com um horário por conexão, o registro **vence sozinho**:

```ts
const VALIDADE = 60_000;

async function bater(usuarioId: string, socketId: string) { // a cada 25 s
  await redis.zadd(`presenca:${usuarioId}`, Date.now(), socketId);
  await redis.pexpire(`presenca:${usuarioId}`, VALIDADE);
}

async function estaOnline(usuarioId: string) {
  return (await redis.zcount(`presenca:${usuarioId}`, Date.now() - VALIDADE, "+inf")) > 0;
}

async function sair(usuarioId: string, socketId: string) {
  await redis.zrem(`presenca:${usuarioId}`, socketId);
}
```

## Pisca-pisca

> [!atencao] Flapping
>
> No elevador, a conexão cai e volta em 3 segundos. Sem cuidado, todos veem "saiu", "entrou", "saiu". Espere uns **10 segundos** antes de anunciar a saída, e confira se a pessoa não voltou.

| Estado | Regra comum |
| --- | --- |
| Online | Há conexão, e a aba teve atividade recente |
| Ausente | Há conexão, mas nada acontece há 5 minutos |
| Offline | Nenhuma conexão. Mostre "visto por último às..." |

> [!nao] Avisar todos a cada mudança
>
> Mil pessoas entrando às 9h, cada uma avisando as outras mil: um milhão de mensagens. Envie só para quem está com **aquela lista aberta**.
