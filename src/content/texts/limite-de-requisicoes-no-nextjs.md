> [!definicao]
>
> ***Rate limit*** é um limite de pedidos por tempo: “cinco tentativas de login por minuto”. Passou disso, o servidor responde **429**, “pedidos demais”, sem fazer o trabalho.

> [!analogia] O pula-pula da praça
>
> O dono do pula-pula dá uma ficha: **três minutos** por criança. Quem quer de novo volta para a fila. Sem a regra, duas crianças pulariam a tarde inteira, e as outras chorariam. Ninguém está sendo castigado. É o que faz o brinquedo servir a todos.

```animacao
ficha-do-pula-pula-nextjs
```

## O contador

Cada chave (uma pessoa, um endereço) tem uma janela de tempo e uma contagem:

```ts lib/limite.ts
import "server-only";

type Janela = { contagem: number; acabaEm: number };
const janelas = new Map<string, Janela>();

export async function permitir(chave: string, maximo: number, segundos: number) {
  const agora = Date.now();
  const atual = janelas.get(chave);

  if (!atual || atual.acabaEm <= agora) {
    janelas.set(chave, { contagem: 1, acabaEm: agora + segundos * 1000 });
    return { ok: true, esperar: 0 };
  }
  atual.contagem += 1;
  return { ok: atual.contagem <= maximo, esperar: Math.ceil((atual.acabaEm - agora) / 1000) };
}
```

## Numa rota

```ts app/api/busca/route.ts
import { permitir } from "@/lib/limite";

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "sem-ip";
  const { ok, esperar } = await permitir(`busca:${ip}`, 3, 60);

  if (!ok) {
    return Response.json(
      { erro: "Muitas buscas. Espere um pouco." },
      { status: 429, headers: { "Retry-After": String(esperar) } },
    );
  }
  return Response.json({ resultados: [] });
}
```

```bash
for i in 1 2 3 4 5; do curl -s -o /dev/null -w "%{http_code} " http://localhost:3000/api/busca; done; echo
curl -s -i http://localhost:3000/api/busca | grep -i "retry-after"
```

```text
200 200 200 429 429
retry-after: 60
```

## No login

Aqui conte **duas** coisas. Só pelo endereço, um ataque com mil máquinas passa. Só pelo e-mail, um engraçadinho trava a conta dos outros.

```ts app/entrar/actions.ts
"use server";

import { headers } from "next/headers";
import { permitir } from "@/lib/limite";

export async function entrar(_: { erro?: string }, formData: FormData) {
  const email = String(formData.get("email")).toLowerCase();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "sem-ip";

  const porIp = await permitir(`login-ip:${ip}`, 20, 60);
  const porConta = await permitir(`login-conta:${email}`, 5, 60);
  if (!porIp.ok || !porConta.ok) return { erro: "Muitas tentativas. Tente em um minuto." };

  // daqui em diante, confira a senha
  return { erro: "E-mail ou senha incorretos" };
}
```

Uma Server Action não escolhe o status da resposta. Ela devolve um recado, e tudo bem: o que importa é não fazer o trabalho caro.

## Com mais de um servidor

O `Map` mora na memória de **um** processo. Com três servidores, o limite vira três vezes maior. E, ao reiniciar, zera. Guarde a contagem num lugar comum, como o Redis:

```ts exemplos/limite-no-redis.ts
export async function permitir(chave: string, maximo: number, segundos: number) {
  const contagem = await redis.incr(chave);
  if (contagem === 1) await redis.expire(chave, segundos);
  return { ok: contagem <= maximo, esperar: await redis.ttl(chave) };
}
```

Se a queda entre as duas primeiras linhas preocupa você, faça-as num só comando com `MULTI`.

## Onde limitar

| Alvo | Por quê |
| --- | --- |
| Login e recuperação de senha | Adivinhação de senha |
| Envio de e-mail ou SMS | Custo, e spam em nome do seu site |
| Chamada a modelo de IA | Cada pedido custa dinheiro |
| Busca e relatórios pesados | Banco lento para todos |

> [!nao] Confiar em qualquer x-forwarded-for
>
> O cabeçalho pode ser inventado por quem pede. Ele só vale quando o **seu** proxy (nginx, CDN ou a hospedagem) o escreve por cima do que chegou. Confira a documentação do que está na frente do seu site.

> [!atencao] Deixe a primeira barreira fora do Next.js
>
> A CDN ou o [firewall](/conceitos/rate-limiting-e-protecao-contra-bots) da hospedagem recusa milhares de pedidos sem acordar o seu servidor. O limite no código fica para as regras que só ele conhece, como “cinco reservas por conta”.
