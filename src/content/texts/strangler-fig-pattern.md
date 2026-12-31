> [!definicao]
>
> No ***Strangler Fig***, uma portaria (um proxy) fica na frente do sistema antigo. No começo, tudo passa direto. A cada parte refeita, a portaria manda **aquela rota** para o novo. Um dia, o antigo não recebe mais nada.

> [!analogia] A figueira
>
> A semente cai no galho de uma árvore velha. As raízes descem **em volta** do tronco, ano após ano, e a figueira se apoia nele enquanto cresce. Quando a árvore de dentro morre, a figueira já fica em pé sozinha. Em nenhum dia houve um buraco na mata.

```animacao
figueira-na-arvore-arq
```

## A portaria

Dois sistemas de verdade e uma portaria de poucas linhas na frente:

```js portaria.mjs
import http from "node:http";
export function servidor(responde) {
  const s = http.createServer((q, r) => responde(q, r));
  return new Promise((ok) => s.listen(0, "127.0.0.1", () => ok({ porta: s.address().port, fecha: () => { s.closeAllConnections(); s.close(); } })));
}
export const portaria = (rotas, antigo) => servidor((q, r) => {
  const destino = Object.entries(rotas).find(([inicio]) => q.url.startsWith(inicio))?.[1] ?? antigo;
  const ida = http.request({ host: "127.0.0.1", port: destino, path: q.url, method: q.method, headers: q.headers }, (v) => { r.writeHead(v.statusCode, v.headers); v.pipe(r); });
  ida.on("error", () => { r.writeHead(502); r.end("ninguém atendeu"); });
  q.pipe(ida);
});
```

```js migra.mjs
import { servidor, portaria } from "./portaria.mjs";
const antigo = await servidor((q, r) => r.end("antigo"));
const novo = await servidor((q, r) => r.end("NOVO"));
const rotas = {};                                    // a tabela que cresce a cada etapa
const porta = await portaria(rotas, antigo.porta);

async function olha(titulo) {
  const linha = [];
  for (const c of ["/cardapio", "/frete?km=8", "/cupom", "/pedido"]) linha.push(`${c.split("?")[0]} ${await (await fetch(`http://127.0.0.1:${porta.porta}${c}`)).text()}`);
  console.log(titulo.padEnd(18), linha.join("  "));
}
await olha("dia 1:");
rotas["/frete"] = novo.porta;  await olha("sai o frete:");
rotas["/cupom"] = novo.porta;  await olha("sai o cupom:");
delete rotas["/cupom"];        await olha("deu ruim, volta:");
[porta, antigo, novo].forEach((s) => s.fecha());
```

O resultado:

```text saída
dia 1:             /cardapio antigo  /frete antigo  /cupom antigo  /pedido antigo
sai o frete:       /cardapio antigo  /frete NOVO  /cupom antigo  /pedido antigo
sai o cupom:       /cardapio antigo  /frete NOVO  /cupom NOVO  /pedido antigo
deu ruim, volta:   /cardapio antigo  /frete NOVO  /cupom antigo  /pedido antigo
```

O endereço que o cliente usa **nunca** mudou. E desfazer o cupom foi apagar uma linha.

Em produção, a portaria é o Nginx, o gateway da nuvem ou o que já estiver na frente do site.

## O passo a passo

**Uma volta do ciclo**

```fluxo
Ponha a portaria na frente, sem mudar nada
Refaça uma parte
Mande 1% das pessoas para ela, depois 10%, depois todas
Espere o fim do mês passar por ela também
Apague a parte velha do código antigo
Escolha a próxima
```

O primeiro passo parece inútil, e é um dos mais valiosos: uma semana só com a portaria, provando que ela não atrapalha.

O quinto é o mais pulado. Código antigo desligado, e não apagado, continua sendo lido, testado e consertado por engano.

## O que complica

| Assunto | O que fazer |
| --- | --- |
| Login dos dois lados | Os dois precisam aceitar a mesma sessão |
| Dados | Quem é o dono de cada tabela, em cada fase? |
| Página com pedaços dos dois | Montar no navegador, ou migrar a página inteira |
| Uma chamada a mais | Alguns milissegundos: meça |

## Serve para mim?

```ramos
Dá para pôr algo na frente?
Site ou API com rotas -> Sim, é o caso perfeito
Programa que lê uma fila -> Sim: a portaria decide para qual fila mandar
Uma parte lá no meio do código -> Não: use Branch by Abstraction
Programa instalado no computador da pessoa -> Não diretamente
```

> [!sim] Pendure um placar na parede
>
> "11 de 34 rotas no novo". É o melhor remédio contra a migração que para no meio.

> [!nao] Migrar o fácil e parar
>
> Com 80% feito, o que sobra é o difícil, e o projeto perde a graça. O resultado são **dois** sistemas para manter, pior que no começo.

> [!atencao] A figueira precisa de árvore
>
> O antigo tem que ficar saudável até o fim. Reserve gente para cuidar dele durante a migração.
