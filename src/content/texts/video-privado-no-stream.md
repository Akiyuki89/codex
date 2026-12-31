> [!definicao]
>
> Um **vídeo privado** no Stream só toca com um **passe assinado**, chamado de token. O seu servidor confere se a pessoa pode ver e cria um passe **com prazo**. O passe entra no endereço no lugar do código do vídeo. Venceu, não toca mais.

> [!analogia] A pulseira do parque aquático
>
> Na bilheteria, conferem o pagamento e colocam uma **pulseira com a data**. Nos brinquedos, ninguém pergunta o seu nome: olham a pulseira. Amanhã ela não vale. E escrever outra data à caneta não engana, porque a pulseira tem um lacre.

```animacao
pulseira-do-parque-cloudflare
```

## O problema

O código do vídeo aparece no HTML da página. Um aluno copia, cola no grupo, e a turma toda assiste sem pagar. Esconder o código não ajuda: o navegador precisa dele.

## Passo 1: exigir o passe

No painel, o vídeo tem a opção de **exigir URLs assinadas**. Num Worker, com o binding do Stream:

```js trecho da documentação
await env.STREAM.video("ID_DO_VIDEO").update({ requireSignedURLs: true });
```

A partir daí, o endereço com o código puro para de funcionar para todos.

## Passo 2: conferir a pessoa e dar o passe

```js trecho
export default {
  async fetch(pedido, env) {
    const aluno = await quemEstaLogado(pedido, env); // a sua regra de login
    if (!aluno?.pagou) return new Response("Só para alunos", { status: 403 });

    const passe = await env.STREAM.video("ID_DO_VIDEO").generateToken({
      expiresAt: Math.floor(Date.now() / 1000) + 2 * 60 * 60, // 2 horas
    });
    return Response.json({ passe });
  },
};
```

Sem dizer o prazo, o passe vale **uma hora**. Na página, ele ocupa o lugar do código:

```text onde o passe entra
https://customer-CODIGO.cloudflarestream.com/PASSE/iframe
```

O Stream não tem versão local; estes dois trechos vêm da documentação de dezembro de 2026.

## O passe por dentro

O passe é um **JWT**: três partes separadas por ponto, com uma assinatura no fim. Quem tem muitos alunos pode pegar uma chave do Stream e assinar no próprio servidor. A conta é comum, e dá para fazer aqui com uma chave de mentira:

```js passe.mjs
import { generateKeyPairSync, sign, verify } from "node:crypto";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const abre = (x) => JSON.parse(Buffer.from(x, "base64url"));

function criarPasse(video, minutos, agora) {
  const corpo = b64({ alg: "RS256", kid: "chave-1" }) + "." + b64({
    sub: video, kid: "chave-1", exp: agora + minutos * 60,
    accessRules: [
      { type: "ip.geoip.country", action: "allow", country: ["BR"] },
      { type: "any", action: "block" },
    ],
  });
  return corpo + "." + sign("RSA-SHA256", Buffer.from(corpo), privateKey).toString("base64url");
}

// imitação da portaria do Stream
function portaria(passe, pais, agora) {
  const [a, b, assinatura] = passe.split(".");
  const certa = verify("RSA-SHA256", Buffer.from(`${a}.${b}`), publicKey, Buffer.from(assinatura, "base64url"));
  if (!certa) return "barrado: assinatura não confere";
  const dados = abre(b);
  if (agora > dados.exp) return "barrado: passe vencido";
  const regra = dados.accessRules.find((r) => r.type === "any" || r.country?.includes(pais));
  return regra.action === "allow" ? `toca o vídeo ${dados.sub}` : "barrado: país não liberado";
}

const agora = 1_800_000_000;
const passe = criarPasse("aula-7", 60, agora);
const [a, b, c] = passe.split(".");
const mexido = [a, b64({ ...abre(b), exp: agora + 9e6 }), c].join(".");

console.log("na hora      ->", portaria(passe, "BR", agora));
console.log("2 horas após ->", portaria(passe, "BR", agora + 7200));
console.log("outro país   ->", portaria(passe, "PT", agora));
console.log("prazo trocado->", portaria(mexido, "BR", agora));
```

```text uma imitação da portaria
na hora      -> toca o vídeo aula-7
2 horas após -> barrado: passe vencido
outro país   -> barrado: país não liberado
prazo trocado-> barrado: assinatura não confere
```

O último caso é o mais importante. Dá para **ler** e **mudar** o passe, pois ele não é segredo. Mas a assinatura deixa de bater, e a portaria percebe.

As regras são lidas de cima para baixo, e vale a primeira que combina. Por isso "bloquear todos" fica no fim.

## O que o passe não impede

- Quem recebeu o passe pode emprestá-lo **até vencer**. Prazo curto reduz o estrago.
- Gravar a tela continua possível. Nada na internet impede isso por completo.
- A lista de **origens permitidas** (em quais sites o player abre) ajuda, mas não substitui o passe.

> [!nao] Nunca assine no navegador
>
> A chave que assina fica só no servidor, como [segredo](/conceitos/variaveis-e-segredos-em-workers). No navegador, qualquer aluno a leria e criaria passes para sempre.

> [!atencao] Primeiro confere, depois assina
>
> O Stream só olha a pulseira. Quem decide se a pessoa merece uma é o seu servidor.
