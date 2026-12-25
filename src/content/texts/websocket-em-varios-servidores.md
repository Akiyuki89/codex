> [!definicao]
>
> Ao crescer para vários servidores, os membros de uma mesma sala ficam **espalhados**. Cada servidor só enxerga os seus.

> [!analogia] Dois salões, uma festa
>
> A festa lotou e abriram um segundo salão. O DJ avisa "a pizza chegou!", mas só o salão dele ouve. Falta uma **caixa de som** ligando os dois.

## O problema

```animacao
metade-da-sala-nao-ouve
```

O nosso teste, com dois servidores, uma pessoa em cada, na mesma sala:

```text
sem canal comum: receberam [ a ]
com Redis:       receberam [ a, b ]
```

> [!nao] "Na minha máquina funciona"
>
> Com uma instância, sempre funciona. Suba **duas** no ambiente de teste, ou o erro aparece no dia em que o autoscaling ligar a segunda.

## A solução

Cada servidor **publica** o recado em um canal comum, e todos **escutam** e repassam aos seus:

```ts
import { Redis } from "ioredis";

const publica = new Redis(process.env.REDIS_URL!);
const escuta = new Redis(process.env.REDIS_URL!); // quem assina precisa de conexão própria

await escuta.psubscribe("sala:*");
escuta.on("pmessage", (_padrao, canal, texto) => {
  for (const socket of salas.get(canal) ?? []) socket.send(texto);
});

export function enviarPara(sala: string, msg: object) {
  return publica.publish(`sala:${sala}`, JSON.stringify(msg));
}
```

No Socket.IO, isso já vem pronto no [adapter](/conceitos/adapter-redis-do-socket-io).

> [!atencao] Pub/Sub do Redis não guarda
>
> Se um servidor piscar, perde o que passou. Por isso, a mensagem importante [vai para o banco antes](/conceitos/entrega-de-mensagens-em-tempo-real).
