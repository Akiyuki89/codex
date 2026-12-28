> [!definicao]
>
> Na **paginação por cursor**, cada página devolve uma marca do lugar onde parou. O pedido seguinte leva a marca. O banco começa dali, usando o índice.

> [!analogia] O alfinete da bordadeira
>
> Dona Lia borda uma toalha longa e para para o almoço. Se anotar “parei no ponto 312”, vai ter de **contar tudo de novo** na volta. Ela espeta um alfinete no último ponto. Continua dali. E se alguém emendar um pedaço no começo da toalha, a conta estaria errada, e o alfinete continua certo.

```animacao
alfinete-da-bordadeira-graphql
```

## A marca

```ts src/dominio/pagina.ts
/** O cursor guarda onde a página parou: o valor da ordenação e o id, que desempata. */
export type Marca = [valor: number | string, id: number]

export const escreverCursor = (marca: Marca) => Buffer.from(JSON.stringify(marca)).toString('base64url')
export function lerCursor(texto: string | null | undefined): Marca | null {
  if (!texto) return null
  try {
    const [valor, id] = JSON.parse(Buffer.from(texto, 'base64url').toString()) as Marca
    if ((typeof valor === 'number' || typeof valor === 'string') && Number.isInteger(id)) return [valor, id]
  } catch {}
  throw new CursorInvalido()
}
export class CursorInvalido extends Error {}

/** Recebe uma linha a mais do que o pedido. Se ela veio, existe próxima página. */
export function montarPagina<T>(linhas: T[], first: number, marcar: (linha: T) => Marca) {
  const edges = linhas.slice(0, first).map((node) => ({ node, cursor: escreverCursor(marcar(node)) }))
  return { edges, pageInfo: { hasNextPage: linhas.length > first, endCursor: edges.at(-1)?.cursor ?? null } }
}
```

O cursor é um texto embaralhado em base64. Não é segredo: é um recado de que o aplicativo **não deve ler nem montar** aquilo. Assim podemos mudar o que vai dentro.

Como ele vem de fora, `lerCursor` desconfia. Um texto inventado vira uma resposta clara, e não um erro do banco.

## O empate

Muitos filmes têm nota 5,4. Se o cursor guardasse só a nota, a próxima página teria duas opções ruins:

- começar em `nota < 5.4`, e **pular** os outros empatados;
- começar em `nota <= 5.4`, e **repetir** os que já apareceram.

Por isso o repositório compara o par:

```sql
SELECT * FROM filmes
WHERE (ordem, id) < (?, ?)
ORDER BY ordem DESC, id DESC
LIMIT ?
```

O índice `filmes_melhores` tem as mesmas duas colunas, na mesma ordem. O banco desce direto ao ponto, sem ordenar nada.

O teste anda pelo catálogo de sete em sete e confere se cada um dos 120 filmes apareceu **uma vez**. Quando tiramos o desempate de propósito, ele acusou.

## Há mais uma página?

A pergunta parece pedir um `count(*)`, que percorre tudo. O truque de `montarPagina` é pedir **uma linha a mais**. Quem quer 20 pede 21. Se a vigésima primeira veio, há mais. Ela não é mostrada.

## Quanto custa pular

Num catálogo de 100 mil filmes, pedimos vinte a partir do 90.000:

```text npm run medir
┌─────────┬────────────────┬─────┐
│ (index) │ jeito          │ ms  │
├─────────┼────────────────┼─────┤
│ 0       │ 'OFFSET 90000' │ 1.2 │
│ 1       │ 'cursor'       │ 0.1 │
└─────────┴────────────────┴─────┘
```

É justo dizer: 1,2 milissegundo não assusta ninguém. O `OFFSET` percorreu o índice inteiro na memória. A diferença cresce com a tabela, e piora quando os dados estão no disco. O ganho maior nem é a velocidade: é **não pular ninguém** quando chega um filme novo.

> [!nao] Ordenar por um valor que muda
>
> As críticas são ordenadas pela data, que não muda. Os filmes, pela nota, que muda. Se um filme sobe enquanto você anda, ele pode aparecer duas vezes ou nenhuma. O cursor não resolve isso. Para uma vitrine de filmes, aceitamos. Para um extrato bancário, ordene por algo fixo.

> [!atencao] “Página 7 de 32”
>
> Com cursor não dá para saltar para a sétima. Rolagem contínua e “carregar mais” combinam com cursor. Se a tela precisa mesmo dos números, e a lista é pequena, [pular por número](/conceitos/paginacao-offset-no-graphql) é honesto e simples.
