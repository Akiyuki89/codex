> [!definicao]
>
> Um **codemod** é um programa que **reescreve código**. Ele lê todos os arquivos do projeto, acha o jeito antigo de fazer algo e troca pelo novo. O Next.js publica um para quase toda mudança grande.

> [!analogia] O mutirão das lâmpadas
>
> O prédio vai trocar todas as lâmpadas antigas por LED. Um mutirão passa de porta em porta e troca. Quando o soquete é diferente, a equipe não força: **deixa um bilhete** na porta, e o morador resolve. O codemod faz igual com os arquivos.

```animacao
mutirao-das-lampadas-nextjs
```

## Atualizar tudo de uma vez

```bash
npx @next/codemod@latest upgrade latest
```

O comando atualiza `next`, `react` e `react-dom` e pergunta quais codemods aplicar. No lugar de `latest` você pode pedir menos:

| Pedido | Vai até | Exemplo |
| --- | --- | --- |
| `patch` | a última correção | 16.5.1 para 16.5.3 |
| `minor` (o padrão) | a última versão do mesmo número grande | 16.2 para 16.5 |
| `major` | a versão estável mais nova | 15.5 para 16.5 |
| `16.5.3` | exatamente essa | |

O projeto também tem o atalho `npx next upgrade`.

## Aplicar um codemod só

O formato é o nome do codemod e a pasta. Este é o que mais ajuda quem vem de versões antigas, em que `params` e `cookies()` não precisavam de `await`:

```bash
npx @next/codemod@latest next-async-request-api .
```

Antes, um arquivo do tempo do Next.js 14:

```tsx exemplos/antes.tsx
export default async function Page({ params }: { params: { id: string } }) {
  const mesa = cookies().get("mesa")?.value;
```

Depois, o que a ferramenta gravou:

```tsx exemplos/depois.tsx
export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const mesa = (await cookies()).get("mesa")?.value;
```

## O bilhete na porta

Às vezes trocar uma linha não resolve. Esta função é comum, sem `async`, e portanto não pode usar `await`:

```ts lib/mesa.ts
export function lerMesa() {
  return cookies().get("mesa")?.value;
}
```

O codemod não adivinha. Ele deixa um comentário e uma conversão de tipo provisória:

```ts lib/mesa.ts
export function lerMesa() {
  return (/* @next-codemod-error Await this API and update its callers; remove the temporary UnsafeUnwrappedCookies cast after repairing the migration. */
  cookies() as unknown as UnsafeUnwrappedCookies).get("mesa")?.value;
}
```

O recado diz: use `await` aqui e arrume quem chama a função. Ache todos os bilhetes com uma busca:

```bash
grep -rn "@next-codemod-error\|UnsafeUnwrapped" app lib
```

O conserto, neste caso, é tornar a função `async` e pôr `await` em quem a chama.

## Os que você mais vai usar

| Codemod | O que troca |
| --- | --- |
| `next-async-request-api` | põe `await` em `params`, `searchParams`, `cookies()`, `headers()` |
| `middleware-to-proxy` | `middleware.ts` vira `proxy.ts`, com a função e as opções |
| `next-lint-to-eslint-cli` | `next lint` vira `eslint .`, e cria o arquivo de configuração |
| `remove-unstable-prefix` | `unstable_cacheTag` vira `cacheTag` |
| `cache-components-instant-false` | libera todas as rotas da conferência do Cache Components, para você ligar aos poucos |

## O passo a passo seguro

**Atualização sem susto**

```fluxo
Faça um commit de tudo
Rode o upgrade
Leia o diff inteiro
Procure os bilhetes
Rode os testes e o next build
Abra as páginas principais no next dev
```

O primeiro passo é obrigatório. Com mudanças fora do git, a ferramenta para:

```text
But before we continue, please stash or commit your git changes.

You may use the --force flag to override this safety check.
```

> [!sim] Leia o diff como se fosse de um colega
>
> O codemod conhece a regra geral, e não o seu projeto. Ele troca a forma do código. Conferir se o comportamento continua certo é com você.

> [!nao] Rodar todos os codemods da lista
>
> Cada um serve para uma mudança de versão. Use só os do caminho entre a sua versão e a nova. O `upgrade` já faz essa escolha, mas pode deixar algum de fora: vindo do 15 com código sem `await`, rode também o `next-async-request-api`.

> [!atencao] O ensaio que mexe no palco
>
> A opção `--dry` promete mostrar as mudanças sem gravar. Na versão 16.5.3, o `middleware-to-proxy` **renomeia o arquivo mesmo com ela**: testamos, e o `middleware.ts` sumiu. Outro motivo para o commit antes. E confira a contagem final: uma pasta errada não dá erro, só diz `0 ok`.
