> [!definicao]
>
> Na abertura, chega mais gente do que o sistema aguenta. A [sala de espera](/conceitos/sala-de-espera) da Cloudflare resolve isso no plano Business. Aqui fazemos uma versão pequena, com um Durable Object e um cookie assinado. Ela protege só este projeto, e cabe no plano grátis.

> [!analogia] A brinquedoteca com hora marcada
>
> No sábado cheio, a moça da porta não deixa ninguém em pé esperando. Ela carimba na mão: **15h20**. Você passeia e volta às 15h20. Ela não precisa lembrar de você: olha o **carimbo** e o relógio. Para o próximo, ela só guarda **qual foi a última hora** que deu.

```animacao
brinquedoteca-hora-marcada-cloudflare
```

## A conta inteira

```js src/dominio/fila.js
// Cada pessoa recebe, na chegada, a hora de entrar. Uma conta só.
export function marcarEntrada(proxima, agora, { porMinuto, folga }) {
  const passo = 60_000 / porMinuto;
  const entra = Math.max(proxima, agora - folga * passo);
  return { entra: Math.max(entra, agora), proxima: entra + passo };
}

export const PASSE_MS = 10 * 60_000;
export const podeEntrar = ({ entra }, agora) => agora >= entra && agora < entra + PASSE_MS;
```

Leia com números. O ritmo é de 60 por minuto, ou um por segundo, e a folga é zero. A porta guarda `proxima`, a hora do próximo lugar:

| Chega | `proxima` era | Entra às | `proxima` vira |
| --- | --- | --- | --- |
| Ana, 10:00:00 | 10:00:00 | 10:00:00 | 10:00:01 |
| Beto, 10:00:00 | 10:00:01 | 10:00:01 | 10:00:02 |
| Caio, 10:00:00 | 10:00:02 | 10:00:02 | 10:00:03 |
| Dora, 10:05:00 | 10:00:03 | 10:05:00 | 10:05:01 |

Dora chegou numa hora calma e entrou direto. A `folga` deixa alguns entrarem de uma vez, para a porta não ser chata em dia comum.

## A porta

```js src/adaptadores/porta.js
import { DurableObject } from "cloudflare:workers";
import { marcarEntrada } from "../dominio/fila.js";

export class Porta extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.proxima = ctx.storage.kv.get("proxima") ?? 0;
  }
  chegou(ritmo) {
    const r = marcarEntrada(this.proxima, Date.now(), ritmo);
    this.proxima = r.proxima;
    this.ctx.storage.kv.put("proxima", r.proxima);
    return r.entra;
  }
}
```

É só isso. Com cem mil pessoas na fila, o objeto guarda **um número**. Ninguém pergunta "já é minha vez?" a cada segundo, porque cada um já sabe a sua hora.

## O carimbo

```js src/adaptadores/visita.js
import { getCookie, setCookie } from "hono/cookie";
import { assinar, confere } from "./assinatura.js";

const NOME = "visita";

// o cookie leva os dados e a marca; quem mudar uma letra perde a marca
export async function darVisita(c, dados) {
  const texto = btoa(JSON.stringify(dados));
  setCookie(c, NOME, `${texto}.${await assinar(texto, c.env.SEGREDO)}`, {
    path: "/", httpOnly: true, secure: true, sameSite: "Lax", maxAge: 3600,
  });
}

export async function lerVisita(c) {
  const [texto, marca] = (getCookie(c, NOME) ?? "").split(".");
  if (!texto || !(await confere(texto, marca, c.env.SEGREDO))) return null;
  return JSON.parse(atob(texto));
}
```

O cookie leva dois dados: quem é e quando entra. A assinatura impede mudar a hora. O `httpOnly` esconde o cookie de scripts da página, e o `secure` impede que ele viaje sem HTTPS.

## A rota

```js src/rotas/sala.js
import { Hono } from "hono";
import { darVisita, lerVisita } from "../adaptadores/visita.js";
import { PASSE_MS } from "../dominio/fila.js";
import { pecas } from "../pecas.js";

export const sala = new Hono();

sala.post("/sala", async (c) => {
  const antiga = await lerVisita(c); // voltou? o lugar na fila continua dela
  if (antiga && Date.now() < antiga.entra + PASSE_MS) return c.json(espera(antiga));

  const { vale } = await c.req.json().catch(() => ({}));
  if (!(await pecas(c.env).porteiro.ehGente(vale, c.req.header("cf-connecting-ip")))) return c.json({ erro: "confirme que é gente" }, 403);

  const ritmo = { porMinuto: Number(c.env.POR_MINUTO), folga: Number(c.env.FOLGA) };
  const visita = { pessoa: crypto.randomUUID(), entra: await c.env.PORTA.getByName("geral").chegou(ritmo) };
  await darVisita(c, visita);
  return c.json(espera(visita));
});

const espera = ({ entra }) => ({ segundos: Math.max(0, Math.ceil((entra - Date.now()) / 1000)) });
```

A ordem importa:

1. **Já tem carimbo?** Devolve a mesma hora. Recarregar a página não perde o lugar nem ganha outro.
2. **É gente?** O [Turnstile](/conceitos/turnstile-no-front-e-no-back) confere **antes** de dar a hora. Ao contrário, um robô pegaria mil lugares na fila.
3. Só então a porta marca a hora.

```js src/adaptadores/turnstile.js
export const turnstile = (endereco, segredo) => ({
  async ehGente(vale, ip) {
    if (typeof vale !== "string" || !vale || vale.length > 2048) return false;
    try {
      const r = await fetch(endereco, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ secret: segredo, response: vale, remoteip: ip }),
        signal: AbortSignal.timeout(3000),
      });
      return (await r.json()).success === true;
    } catch {
      return false; // na dúvida, não entra; a pessoa tenta de novo
    }
  },
});
```

## O limite por pessoa

No `wrangler.jsonc`, a linha `ratelimits` cria um contador pronto:

```json trecho do wrangler.jsonc
"ratelimits": [{ "name": "LIMITE", "namespace_id": "1001", "simple": { "limit": 10, "period": 60 } }]
```

E a rota de compra pergunta: `await env.LIMITE.limit({ key: visita.pessoa })`. São dez tentativas por minuto **por pessoa**, e não por IP. Numa faculdade, mil alunos saem pelo mesmo IP.

O contador é por ponto da rede e aproximado. Serve para frear, e não para cobrar.

## Vendo a porta trabalhar

Ritmo de 60 por minuto e folga de 3. Oito pessoas chegam juntas: uma entra na vez dela, três usam a folga, e as outras esperam.

```text simulação local
Ana    entra em 0 s
Beto   entra em 0 s
Caio   entra em 0 s
Dora   entra em 0 s
Eva    entra em 1 s
Fábio  entra em 2 s
Gil    entra em 3 s
Hugo   entra em 4 s

Hugo recarrega:        {"segundos":4}
Hugo tenta antes:      passe pela sala de espera
vale repetido:         confirme que é gente
cookie inventado:      passe pela sala de espera
Hugo, na hora dele:    202
Ana tenta 14 compras:  4 barradas pelo limite
```

O Turnstile daqui é imitado: aceita vales que começam com `gente-`, uma vez cada. O de verdade se liga trocando duas variáveis.

## Escolher o ritmo

Quantas pessoas por minuto? Meça quanto o sistema aguenta e use **metade**. Se cada comprador faz uns dez pedidos ao servidor, 300 por minuto são 50 pedidos por segundo. Ainda sobra espaço para as repetições.

E uma porta só? Ela é **um** Durable Object, com o limite recomendado de mil chamadas por segundo. Para uma abertura maior, crie dez portas, sorteie uma por pessoa e dê a cada uma um décimo do ritmo.

## O que ela não faz

| | A nossa | [A da Cloudflare](/conceitos/sala-de-espera) |
| --- | --- | --- |
| Conta quem **saiu** e libera a vaga | Não: só marca o ritmo | Sim |
| Protege o servidor de origem inteiro | Não: só as rotas que conferem | Sim |
| Sorteio na abertura | Não | Enterprise |
| Preço | Os pedidos do Worker | Business em diante |

> [!nao] Robô paciente ainda passa
>
> Turnstile, limite e quatro por pessoa **encarecem** a vida do cambista. Nenhum acaba com ele. O que mais funciona é fora do código: ingresso com nome, conferido na entrada.

> [!atencao] Diga a hora, não a posição
>
> "Você é o 4.812º" assusta e não ajuda. "Sua vez é às 15h20" deixa a pessoa fazer um café. E custa menos: ninguém precisa perguntar de novo.
