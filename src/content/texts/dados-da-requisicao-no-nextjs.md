> [!definicao]
>
> **Dados do pedido** são informações que chegam **junto com a visita**: cookies, cabeçalhos, o endereço. No build elas não existem, porque ninguém visitou ainda.

> [!analogia] O check-in do hotel
>
> O hotel arruma os quartos **antes** de você chegar: cama, toalha, sabonete. Seu nome, seu documento e sua preferência por andar alto só aparecem **no balcão**. Ninguém consegue preencher a ficha na véspera. Um bom hotel deixa tudo pronto e, no check-in, só faz a parte que depende de você.

```animacao
check-in-do-hotel-nextjs
```

## As quatro fontes

| Fonte | O que traz | De onde importar |
| --- | --- | --- |
| `cookies()` | Pequenos textos guardados no navegador | `next/headers` |
| `headers()` | Informações do pedido: idioma, navegador, IP | `next/headers` |
| `params` | O pedaço variável do caminho, `/prato/7` | Prop da página |
| `searchParams` | O que vem depois do `?` | Prop da página |

Todas são **promises**. Esquecer o `await` é o tropeço mais comum de quem vem da versão 14.

## Ler no lugar certo

```tsx app/page.tsx
import { Suspense } from "react";
import { cookies, headers } from "next/headers";

async function Saudacao() {
  const nome = (await cookies()).get("nome")?.value;
  const idioma = (await headers()).get("accept-language") ?? "não informado";

  return <p>{`Olá, ${nome ?? "visitante"} (idioma: ${idioma})`}</p>;
}

export default function Page() {
  return (
    <main>
      <h1>Restaurante</h1>
      <Suspense fallback={<p>Olá!</p>}>
        <Saudacao />
      </Suspense>
    </main>
  );
}
```

```bash
curl -s -b "nome=Ana" -H "Accept-Language: pt-BR" http://localhost:3000 | grep -oE "Olá, [^<]+\)" | head -1
```

```text
Olá, Ana (idioma: pt-BR)
```

O título ficou pronto no build. Só a saudação esperou o pedido. Sem o `<Suspense>`, o build [reclama](/conceitos/dados-fora-do-suspense), porque a página inteira ficaria parada por causa de um cookie.

## Gravar um cookie

Um Server Component **lê**, mas não grava: quando ele roda, a resposta já começou a sair. Grave numa [Server Action](/conceitos/use-server) ou num [Route Handler](/conceitos/route-handlers):

```tsx app/preferencias/page.tsx
import { cookies } from "next/headers";

async function salvarNome(formData: FormData) {
  "use server";
  const nome = String(formData.get("nome")).slice(0, 40);

  (await cookies()).set("nome", nome, {
    httpOnly: true, // JavaScript da página não lê
    secure: true, // só viaja por HTTPS
    sameSite: "lax", // não vai em formulário de outro site
    maxAge: 60 * 60 * 24 * 30, // trinta dias, em segundos
  });
}

export default function Page() {
  return (
    <form action={salvarNome}>
      <label>
        Seu nome <input name="nome" required />
      </label>
      <button>Salvar</button>
    </form>
  );
}
```

Tentar gravar direto num componente dá este erro:

```text
Error: Cookies can only be modified in a Server Action or Route Handler.
```

## O IP de quem visita

```ts lib/ip.ts
import { headers } from "next/headers";

export async function ipDoVisitante() {
  const lista = (await headers()).get("x-forwarded-for");
  return lista?.split(",")[0].trim() ?? "desconhecido";
}
```

> [!nao] Não confie de olhos fechados
>
> Quem escreve esse cabeçalho é o servidor **na frente** do seu. Se não há nenhum, qualquer pessoa inventa o valor. Configure o proxy para sobrescrevê-lo.

## Levar o valor para dentro do cache

Uma função com [`"use cache"`](/conceitos/use-cache) não pode chamar `cookies()`: o resultado de uma pessoa seria servido a outra. Leia **fora** e passe o valor:

```tsx app/loja/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";

async function Entrega({ cidade }: { cidade: string }) {
  "use cache";
  return <p>Entregamos em {cidade} em 40 minutos.</p>;
}

async function EntregaDaPessoa() {
  const cidade = (await cookies()).get("cidade")?.value ?? "Recife";
  return <Entrega cidade={cidade} />;
}

export default function Page() {
  return (
    <Suspense fallback={<p>Calculando entrega…</p>}>
      <EntregaDaPessoa />
    </Suspense>
  );
}
```

Uma resposta guardada **por cidade**, e não por pessoa.

> [!atencao] Leia o mais embaixo possível
>
> Um `await cookies()` no `layout.tsx` raiz arrasta todas as páginas para depois do pedido. Mova a leitura para o componente que usa o valor, como o botão da conta.
