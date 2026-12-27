> [!definicao]
>
> **after** agenda um trabalho para **depois** que a resposta foi enviada. A pessoa recebe a página e segue a vida. O servidor continua ocupado por mais um instante.

> [!analogia] Salão de cabeleireiro
>
> O corte terminou. A cabeleireira cobra, agradece e abre a porta. **Só então** varre o chão e anota o horário no caderno. Ninguém prende o cliente na cadeira para varrer. E se acabar a luz no meio da varrição? O chão fica sujo e pronto. Por isso ela não deixa para depois algo que **precisa** acontecer, como cobrar.

```animacao
varrer-depois-nextjs
```

## Medir a diferença

Um registro demora 2 segundos para ser gravado. Duas rotas fazem a mesma coisa. A primeira espera:

```ts app/api/esperando/route.ts
import { registrar } from "@/lib/registro";

export async function POST() {
  await registrar("pedido recebido");
  return Response.json({ ok: true });
}
```

A segunda responde antes:

```ts app/api/depois/route.ts
import { after } from "next/server";
import { registrar } from "@/lib/registro";

export async function POST() {
  after(() => registrar("pedido recebido"));
  return Response.json({ ok: true });
}
```

```bash
for r in esperando depois; do
  curl -s -o /dev/null -X POST -w "$r: %{time_total}s\n" http://localhost:3000/api/$r
done
```

```text
esperando: 2.014801s
depois: 0.007779s
```

No terminal do servidor, os dois registros aparecem. O segundo chegou com a resposta já entregue:

```text
registrado: pedido recebido
registrado: pedido recebido
```

## Dentro de uma ação

É o uso mais comum. A ação grava o pedido, que é importante, e deixa a estatística para depois:

```ts app/actions.ts
"use server";

import { cookies } from "next/headers";
import { after } from "next/server";
import { registrar } from "@/lib/registro";

export async function pedir(formData: FormData) {
  const prato = String(formData.get("prato"));
  // aqui você grava o pedido no banco, com await

  after(async () => {
    const mesa = (await cookies()).get("mesa")?.value ?? "sem mesa";
    await registrar(`${prato} para ${mesa}`);
  });
}
```

## Em páginas, leia antes

Em ações e rotas, você pode chamar `cookies()` dentro do `after`, como acima. Num Server Component, **não**: o Next.js precisa saber, durante o desenho, qual pedaço depende da pessoa. Leia antes e passe o valor:

```tsx app/pratos/visita.tsx
import { headers } from "next/headers";
import { after } from "next/server";
import { registrar } from "@/lib/registro";

export async function Visita() {
  const idioma = (await headers()).get("accept-language") ?? "nenhum"; // antes
  after(() => registrar(`visita em ${idioma}`));
  return null;
}
```

E cuidado com página pronta: se ela é feita no build, o `after` também roda **no build**, e não a cada visita.

> [!nao] Contar visitas com after numa página
>
> Nos nossos testes com `partialPrefetching: true`, uma visita gerou **duas** linhas no registro, porque o servidor desenha a parte dinâmica duas vezes. Para contar acessos, use uma ferramenta que roda [no navegador](/conceitos/use-report-web-vitals).

## Quando não usar

| Trabalho | Lugar |
| --- | --- |
| Estatística, registro, aquecer um cache | `after` |
| E-mail de confirmação, cobrança | [Fila de tarefas](/conceitos/tarefas-em-segundo-plano-no-nextjs) |
| Algo de que a tela precisa agora | `await`, antes de responder |

O `after` tenta **uma vez**, no mesmo processo que atendeu o pedido. Se ele falhar ou o servidor reiniciar, ninguém tenta de novo.

> [!atencao] Ele roda até quando dá errado
>
> A função agendada roda mesmo que a página termine em `notFound`, `redirect` ou erro. É útil para registrar falhas. Mas não conte com ela para confirmar um sucesso: agende **depois** da linha que grava.
