> [!definicao]
>
> **Estado na URL** é guardar a escolha do usuário **no endereço**, depois do `?`, em vez de guardar na memória da tela. Em `/pratos?busca=mo&pagina=2`, o próprio link conta o que está sendo visto.

> [!analogia] A receita anotada com os ajustes
>
> Se você decora “meia xícara a mais de leite”, só você sabe. Se **escreve na receita**, qualquer pessoa que a receber faz o mesmo bolo. O `useState` é a memória. A URL é a anotação no papel.

```animacao
receita-com-ajustes-nextjs
```

## O que ganha quem usa a URL

- O link **compartilhado** abre igual para a outra pessoa.
- **Recarregar** não perde o filtro.
- O botão **Voltar** desfaz a última escolha.
- O servidor já recebe o filtro e devolve só o necessário.

## A busca completa

O `<Form>` de `next/form` é um formulário que, ao enviar, coloca os campos na URL e navega **sem recarregar**:

```tsx app/pratos/page.tsx
import Form from "next/form";
import { Suspense } from "react";
import { procurarPratos } from "@/lib/procurar-pratos";

type Busca = PageProps<"/pratos">["searchParams"];

export default function Page({ searchParams }: PageProps<"/pratos">) {
  return (
    <main>
      <Form action="/pratos">
        <input name="busca" aria-label="Procurar prato" />
        <button>Procurar</button>
      </Form>

      <Suspense fallback={<p>Procurando…</p>}>
        <Resultado searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Resultado({ searchParams }: { searchParams: Busca }) {
  const { busca } = await searchParams;
  const termo = typeof busca === "string" ? busca : "";
  const pratos = await procurarPratos(termo);

  return (
    <ul>
      {pratos.map((prato) => (
        <li key={prato}>{prato}</li>
      ))}
    </ul>
  );
}
```

```ts lib/procurar-pratos.ts
const pratos = ["Moqueca", "Feijoada", "Tapioca", "Mocotó"];

export async function procurarPratos(termo: string) {
  await new Promise((pronto) => setTimeout(pronto, 300)); // finge ser um banco
  return pratos.filter((prato) => prato.toLowerCase().includes(termo.toLowerCase()));
}
```

```bash
curl -s "http://localhost:3000/pratos?busca=mo" | grep -o "<li>[^<]*</li>"
```

```text
<li>Moqueca</li>
<li>Mocotó</li>
```

O campo e o botão aparecem na hora. A lista chega em seguida, já filtrada no servidor.

## Paginação é só um link

```tsx app/paginacao.tsx
import Link from "next/link";

export function Paginacao({ pagina, busca }: { pagina: number; busca: string }) {
  const link = (numero: number) => `/pratos?${new URLSearchParams({ busca, pagina: String(numero) })}`;

  return (
    <nav aria-label="Páginas">
      {pagina > 1 && <Link href={link(pagina - 1)}>Anterior</Link>}
      <Link href={link(pagina + 1)}>Próxima</Link>
    </nav>
  );
}
```

O `URLSearchParams` cuida de espaços, acentos e do `&` dentro do texto.

## O mesmo nome duas vezes

Em `?tipo=peixe&tipo=vegano`, `searchParams.tipo` é uma **lista**. E sem o parâmetro, é `undefined`. Por isso o tipo é `string | string[] | undefined`, e o exemplo confere com `typeof`.

## URL ou useState?

| Informação | Onde guardar |
| --- | --- |
| Busca, filtro, ordem, página, aba | URL |
| Janela aberta, campo sendo digitado | [`useState`](/conceitos/estado-no-react) |
| Item do carrinho | Banco de dados ou cookie |
| Senha, documento, dado de saúde | **Nunca** na URL: ela fica no histórico e nos registros do servidor |

> [!atencao] Atualizar a cada tecla
>
> Se quer que a lista mude enquanto a pessoa digita, use `router.replace` com uma pequena espera de 300 ms depois da última tecla. Com `push`, cada letra viraria uma entrada no botão Voltar.
