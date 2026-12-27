> [!definicao]
>
> **`cache`**, do React, embrulha uma função para que ela rode **uma vez por desenho da página** com os mesmos argumentos. Quem chamar de novo recebe o mesmo resultado.

> [!analogia] Um só vai ao mercado
>
> Três pessoas da casa precisam de leite. Sem combinar, as três vão ao mercado. Combinando, **uma** vai e o leite serve a todos. Amanhã, com outra necessidade, alguém vai de novo: o combinado vale **por ida**, e não para sempre.

```animacao
um-so-vai-ao-mercado-nextjs
```

## O problema: todo mundo quer o usuário

O cabeçalho mostra o nome. A página confere a permissão. O rodapé mostra o plano. Passar o usuário do topo até embaixo, por props, amarra tudo. É melhor cada um pedir:

```ts lib/usuario.ts
import { cache } from "react";

export const usuarioAtual = cache(async (id: string) => {
  console.log("consultando o banco:", id);
  await new Promise((ok) => setTimeout(ok, 300));
  return { nome: "Ana", plano: "premium" };
});
```

```tsx app/page.tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { usuarioAtual } from "@/lib/usuario";

async function lerId() {
  return (await cookies()).get("id")?.value ?? "0";
}

async function Cabecalho() {
  const usuario = await usuarioAtual(await lerId());
  return <header>Olá, {usuario.nome}</header>;
}

async function Rodape() {
  const usuario = await usuarioAtual(await lerId());
  return <footer>Plano {usuario.plano}</footer>;
}

export default function Page() {
  return (
    <Suspense fallback={<p>…</p>}>
      <Cabecalho />
      <Rodape />
    </Suspense>
  );
}
```

Uma visita com o cookie `id=7`. O terminal do servidor, primeiro **sem** o embrulho:

```text
consultando o banco: 7
consultando o banco: 7
consultando o banco: 7
consultando o banco: 7
```

E **com** ele:

```text
consultando o banco: 7
consultando o banco: 7
```

São dois componentes, e o `cache` fez os dois dividirem a consulta. Mas por que sobraram **duas** linhas, e não uma?

> [!nao] Uma visita pode ter dois desenhos
>
> Medimos na versão 16.5.3: com `partialPrefetching: true`, o servidor desenhou a página **duas vezes** por visita, e cada desenho tem a sua memória. Com a opção em `false`, foi uma vez só. A documentação não fala desse número, então trate-o como um detalhe que pode mudar. A lição que fica: `cache` evita repetição **dentro** de um desenho, e não promete uma única consulta por visita.

## React.cache ou "use cache"?

Os nomes confundem, e eles fazem coisas diferentes:

| | `cache` do React | `"use cache"` do Next.js |
| --- | --- | --- |
| Dura | Um desenho da página | Minutos, horas, dias |
| Compartilha entre pessoas | Nunca | Sim |
| Pode ler cookies dentro | Sim | Não |
| Serve para | Não repetir na mesma página | Não repetir entre visitas |

> [!sim] Dado de uma pessoa, cache do React
>
> Usuário logado, carrinho e permissões ficam bem com `cache`. Como ele esquece tudo no fim, não há risco de mostrar a conta de um para outro.

## Os argumentos precisam ser os mesmos

A comparação é por **identidade**. Textos e números iguais contam como iguais. Dois objetos `{ id: 1 }` criados em lugares diferentes, **não**:

```ts lib/comparar.ts
import { cache } from "react";

export const porId = cache(async (id: string) => ({ id })); // reaproveita

export const porObjeto = cache(async (filtro: { id: string }) => filtro); // consulta toda vez
```

## Erro comum: criar o cache dentro do componente

`const buscar = cache(fn)` escrito **dentro** do componente cria uma memória nova a cada chamada, e nada é reaproveitado. Crie a função embrulhada **fora**, num arquivo, e importe a mesma em todos os lugares.

> [!nao] Fora do desenho da página
>
> Num [Route Handler](/conceitos/route-handlers), `cache` não reaproveita nada, porque ali não há componentes sendo desenhados. Guarde o resultado numa variável.

> [!atencao] O fetch já faz isso sozinho
>
> Chamadas `fetch` do tipo GET com o mesmo endereço e as mesmas opções são reaproveitadas, sem embrulho. No mesmo teste, dois componentes com `fetch` igual geraram **uma** chamada por visita. `cache` é para o resto: consultas ao banco e bibliotecas de terceiros.
