> [!definicao]
>
> Uma cópia do serviço **nasce** (liga, abre conexões) e **morre** (troca de versão, menos movimento) várias vezes por dia. Nascer e morrer direito é fazer isso sem que ninguém veja erro.

> [!analogia] O garçom no turno
>
> Ele chega, veste o avental, lê o cardápio do dia, e só **então** pega mesas. No fim do turno, não larga a bandeja no meio do salão: para de aceitar mesas novas, termina as dele e vai embora.

```animacao
turno-do-garcom-arq
```

## Vivo ou pronto?

| Pergunta | Se a resposta for não |
| --- | --- |
| **Vivo?** (*liveness*) | Reinicie: ele travou |
| **Pronto?** (*readiness*) | Não mande gente, mas deixe quieto |

Trocar as duas é um clássico. Imagine a sonda de **vida** conferindo o banco. O banco soluça por 20 segundos, **todas** as cópias se declaram mortas, e todas reiniciam ao mesmo tempo. O soluço virou apagão.

## O serviço completo

```js servico.mjs
import http from "node:http";
let pronto = false, saindo = false;

const s = http.createServer((req, res) => {
  if (req.url === "/vivo") return res.end("sim");                     // só: "estou respondendo?"
  if (req.url === "/pronto") { res.statusCode = pronto && !saindo ? 200 : 503; return res.end(); }
  setTimeout(() => res.end("pedido fechado"), 400);                    // trabalho de verdade
});
s.listen(4555, "127.0.0.1");
setTimeout(() => { pronto = true; }, 300);                             // abriu o banco, leu a configuração

process.on("SIGTERM", async () => {
  console.log("servidor: recebi o aviso, termino o que comecei");
  saindo = true;                                                       // 1. saio da lista
  await new Promise((r) => setTimeout(r, 200));                        // 2. dou tempo de a lista atualizar
  s.close(() => { console.log("servidor: tudo entregue, fecho a porta"); process.exit(0); }); // 3. termino
  setTimeout(() => process.exit(1), 5000).unref();                     // 4. mas não para sempre
});
```

Agora, uma cópia nascendo, atendendo e recebendo o aviso **no meio** de um pedido:

```js vida.mjs
import { spawn } from "node:child_process";
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const olha = async (c) => { const r = await fetch("http://127.0.0.1:4555" + c); return r.status; };

const p = spawn("node", ["servico.mjs"], { stdio: "inherit" });
while (!(await olha("/vivo").catch(() => 0))) await dorme(10);
console.log("acabou de ligar:  vivo", await olha("/vivo"), " pronto", await olha("/pronto"));
await dorme(400);
console.log("um pouco depois:  vivo", await olha("/vivo"), " pronto", await olha("/pronto"));

const pedido = fetch("http://127.0.0.1:4555/pedido").then((r) => r.text());
await dorme(50); p.kill("SIGTERM"); await dorme(50);
console.log("durante a saída:  vivo", await olha("/vivo"), " pronto", await olha("/pronto"));
console.log("quem já estava dentro:", await pedido);
p.on("exit", (c) => console.log("saiu com código", c));
```

O resultado:

```text saída
acabou de ligar:  vivo 200  pronto 503
um pouco depois:  vivo 200  pronto 200
servidor: recebi o aviso, termino o que comecei
durante a saída:  vivo 200  pronto 503
quem já estava dentro: pedido fechado
servidor: tudo entregue, fecho a porta
saiu com código 0
```

A pessoa que estava no meio da compra recebeu "pedido fechado", sem saber que o servidor dela estava de saída.

## A ordem para sair

**Os quatro passos do fim de turno**

```fluxo
Avise que não está mais pronto
Espere alguns segundos: quem distribui demora a saber
Pare de aceitar e termine o que tem na mão
Feche o banco e as filas, e saia
```

O segundo passo é o mais esquecido. Sem ele, chegam pedidos a uma porta que acabou de fechar.

> [!sim] Teste com um deploy ao meio-dia
>
> Faça pedidos sem parar enquanto troca a versão e conte os erros. O número certo é zero.

> [!nao] Trabalho longo preso à cópia
>
> Um relatório de 20 minutos não cabe no fim de turno de 30 segundos. Ponha em uma fila, com o progresso salvo, para outra cópia continuar.

> [!atencao] Queda seca acontece
>
> A energia acaba sem mandar aviso. Sair com educação reduz os erros do dia a dia; para o resto, valem [idempotência](/conceitos/idempotencia) e [outbox](/conceitos/outbox-pattern).
