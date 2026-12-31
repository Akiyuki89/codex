> [!definicao]
>
> Quando o Access aprova alguém, ele manda ao seu servidor um **crachá assinado**, no cabeçalho `Cf-Access-Jwt-Assertion`. O servidor confere quatro coisas: **assinatura**, **emissor**, **destino** e **prazo**. Assim ele recusa quem chegou sem passar pela Cloudflare.

> [!analogia] A receita do médico
>
> O farmacêutico não aceita qualquer papel escrito "pode vender". Ele olha a **assinatura** e o carimbo, vê se o nome é **do cliente**, se a receita é **deste remédio** e se **ainda vale**. Um papel com três itens certos e um errado não vende nada.

```animacao
receita-do-medico-cloudflare
```

## Por que conferir de novo

O Access já conferiu na borda. O problema é o pedido que **não passou pela borda**. Alguém acha o IP do servidor, ou uma máquina da rede interna fala direto com ele. Esse pedido pode trazer um cabeçalho inventado:

```text um cabeçalho que qualquer um escreve
Cf-Access-Authenticated-User-Email: diretora@exemplo.com.br
```

Um programa que acredita nisso está aberto. O JWT é diferente: ele tem uma **assinatura** que só a chave privada da Cloudflare consegue fazer.

## O que há dentro

| Campo | Diz | Confira se |
| --- | --- | --- |
| `iss` | Quem emitiu | É `https://nome-do-time.cloudflareaccess.com` |
| `aud` | Para qual aplicação | Contém a **etiqueta AUD** do seu sistema |
| `exp` | Quando vence | Está no futuro |
| `nbf` | A partir de quando vale | Já passou |
| `email` | Quem é a pessoa | Existe (robôs trazem `common_name`) |

A **etiqueta AUD** é um código que o painel mostra em cada aplicação. Sem conferir o `aud`, o crachá do refeitório abriria o cofre: os dois são assinados pelo mesmo time.

## O programa que confere

A biblioteca `jose` faz isso em duas linhas. Para entender, veja a conta inteira só com o que já vem no Node:

```js conferir.mjs
import { createPublicKey, verify } from "node:crypto";
const abrir = (t) => JSON.parse(Buffer.from(t, "base64url").toString());

export function conferir(jwt, { chaves, iss, aud, agora }) {
  const partes = (jwt ?? "").split(".");
  if (partes.length !== 3) return { ok: false, motivo: "sem crachá" };
  const cab = abrir(partes[0]);
  if (cab.alg !== "RS256") return { ok: false, motivo: "algoritmo não aceito" };
  const jwk = chaves.find((k) => k.kid === cab.kid);
  if (!jwk) return { ok: false, motivo: "chave desconhecida" };
  const certa = verify("RSA-SHA256", Buffer.from(partes[0] + "." + partes[1]),
    createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(partes[2], "base64url"));
  if (!certa) return { ok: false, motivo: "assinatura falsa" };
  const c = abrir(partes[1]);
  if (c.iss !== iss) return { ok: false, motivo: "outro emissor" };
  if (![c.aud].flat().includes(aud)) return { ok: false, motivo: "crachá de outro sistema" };
  if (c.exp <= agora) return { ok: false, motivo: "vencido" };
  if (c.nbf > agora) return { ok: false, motivo: "ainda não vale" };
  return { ok: true, quem: c.email ?? c.common_name };
}
```

Agora um teste com chaves criadas na hora, no papel da Cloudflare:

```js testar.mjs
import { generateKeyPairSync, sign } from "node:crypto";
import { conferir } from "./conferir.mjs";
const par = generateKeyPairSync("rsa", { modulusLength: 2048 });
const outro = generateKeyPairSync("rsa", { modulusLength: 2048 });
const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const emitir = (dados, chave = par.privateKey) => {
  const t = b({ alg: "RS256", kid: "chave-1", typ: "JWT" }) + "." + b(dados);
  return t + "." + sign("RSA-SHA256", Buffer.from(t), chave).toString("base64url");
};
const ISS = "https://meu-time.cloudflareaccess.com";
const regra = { chaves: [{ ...par.publicKey.export({ format: "jwk" }), kid: "chave-1" }], iss: ISS, aud: "aud-do-painel", agora: 1000 };
const base = { iss: ISS, aud: ["aud-do-painel"], email: "ana@exemplo.com.br", nbf: 900, exp: 2000 };

const bom = emitir(base);
const [h, , s] = bom.split(".");
const casos = {
  "crachá bom": bom,
  "sem crachá": undefined,
  "nome trocado": [h, b({ ...base, email: "diretora@exemplo.com.br" }), s].join("."),
  "chave do invasor": emitir(base, outro.privateKey),
  "de outro sistema": emitir({ ...base, aud: ["aud-do-refeitorio"] }),
  "vencido": emitir({ ...base, exp: 950 }),
};
for (const [nome, jwt] of Object.entries(casos)) {
  const r = conferir(jwt, regra);
  console.log(nome.padEnd(18), r.ok ? "entra: " + r.quem : "recusado: " + r.motivo);
}
```

```text seis crachás
crachá bom         entra: ana@exemplo.com.br
sem crachá         recusado: sem crachá
nome trocado       recusado: assinatura falsa
chave do invasor   recusado: assinatura falsa
de outro sistema   recusado: crachá de outro sistema
vencido            recusado: vencido
```

O texto do crachá não é secreto: qualquer um lê. O que ninguém consegue é **mudar** uma letra sem quebrar a assinatura.

## Com a biblioteca, no dia a dia

```js servidor.mjs
import { createRemoteJWKSet, jwtVerify } from "jose";
const TIME = "https://meu-time.cloudflareaccess.com";
const chaves = createRemoteJWKSet(new URL(TIME + "/cdn-cgi/access/certs"));

export async function quemE(req) {
  const jwt = req.headers["cf-access-jwt-assertion"];
  if (!jwt) return null;
  const { payload } = await jwtVerify(jwt, chaves, { issuer: TIME, audience: process.env.POLICY_AUD });
  return payload.email ?? payload.common_name;
}
```

Este trecho segue o exemplo da documentação e não foi executado, porque precisa de um time de verdade.

## As chaves mudam

Pela documentação de dezembro de 2026, a Cloudflare troca a chave a cada **6 semanas**, e a anterior ainda vale por **7 dias**. Por isso leia as chaves do endereço `/cdn-cgi/access/certs` e escolha pelo `kid`. Uma chave copiada para dentro do código funciona hoje e **para de funcionar** daqui a algumas semanas.

## Jeitos mais curtos

- **No Tunnel**: a opção de proteger com o Access faz o `cloudflared` conferir o crachá antes de entregar o pedido.
- **No Worker**: `ctx.access` já traz a identidade conferida, sem você ler o JWT.

> [!nao] Use o cabeçalho, e não o cookie
>
> O crachá também viaja no cookie `CF_Authorization`. A documentação recomenda ler o cabeçalho, porque o cookie nem sempre chega ao servidor.

> [!atencao] Falhou, recuse
>
> Se a etiqueta AUD não está configurada, ou se as chaves não puderam ser lidas, responda **403**. Um "se der erro, deixa passar" transforma uma falha de rede em porta aberta.
