> [!definicao]
>
> Na **negociação de conteúdo**, o cliente diz quais formatos aceita e o quanto gosta de cada um. O servidor escolhe o melhor entre os que sabe fazer.

> [!analogia] O guichê de idiomas
>
> No aeroporto, o turista mostra um cartão: "**espanhol, de preferência**; inglês também serve; francês, em último caso". O atendente fala inglês e francês. Responde em inglês, sem que ninguém precise de um guichê por língua.

```animacao
guiche-de-idiomas-api-tempo
```

## O cartão do cliente

Um navegador manda algo assim:

```http
Accept: text/html,application/xhtml+xml,*/*;q=0.8
```

O `q` é a nota, de 0 a 1. Sem ele, vale 1. `*/*` quer dizer "qualquer coisa", e aqui com nota menor.

```ts src/http/negociacao.ts
/**
 * Lê cabeçalhos como "text/html, text/csv;q=0.5, *\/*;q=0.1" e escolhe entre as opções da casa.
 * No empate, vale a ordem da casa. Sem acordo, responde null.
 */
export function escolher<T extends string>(cabecalho: string, opcoes: readonly T[]): T | null {
  const notas = new Map<string, number>()
  for (const parte of cabecalho.toLowerCase().split(',').slice(0, 30)) {
    const [nome = '', ...parametros] = parte.split(';').map((p) => p.trim())
    const q = parametros.find((p) => p.startsWith('q='))
    notas.set(nome, q ? Number(q.slice(2)) || 0 : 1)
  }
  let melhor: T | null = null
  let maior = 0
  for (const opcao of opcoes) {
    // O pedido mais específico manda: text/csv vence text/*, que vence */*.
    const nota = notas.get(opcao) ?? notas.get(`${opcao.split('/')[0]}/*`) ?? notas.get('*/*') ?? notas.get('*') ?? 0
    if (nota > maior) [melhor, maior] = [opcao, nota]
  }
  return melhor
}
```

Para onde olhar:

- **O mais específico manda.** Se alguém escreve `text/*;q=0.5, text/csv;q=0`, está dizendo "qualquer texto, menos CSV". O teste confere esse caso.
- **`slice(0, 30)`** corta listas absurdas. Um cabeçalho vem de fora, e tudo que vem de fora precisa de limite.
- **A função não sabe o que é um formato.** Ela serve igualzinho para escolher entre `br` e `gzip` no `Accept-Encoding`.

## As três roupas

```ts src/http/formatos.ts
import type { Painel } from '../aplicacao/painel.ts'

type Conteudo = Pick<Painel, 'leituras' | 'faltando'>

const limpar = (texto: string) => texto.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const hora = (iso: string) => `<time datetime="${iso}">${iso.slice(11, 16)} UTC</time>`

/** O mesmo conteúdo, em três roupas. A primeira é a que vale para quem aceita qualquer uma. */
export const formatos = {
  'application/json': ({ leituras, faltando }: Conteudo) => JSON.stringify({ completo: faltando.length === 0, leituras, faltando }),

  'text/csv': ({ leituras, faltando }: Conteudo) =>
    [
      'estacao,temperatura,umidade,vento,medida_em,situacao',
      ...leituras.map((l) => [l.estacao, l.temperatura, l.umidade, l.vento, l.medidaEm, l.antiga ? 'antiga' : 'atual'].join(',')),
      ...faltando.map((f) => `${f.estacao},,,,,sem resposta`),
    ].join('\r\n') + '\r\n',

  'text/html': ({ leituras, faltando }: Conteudo) => `<!doctype html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>O tempo agora</title>
<h1>O tempo agora</h1>
${faltando.length ? `<p role="status">Sem resposta de: ${faltando.map((f) => limpar(f.estacao)).join(', ')}.</p>` : ''}
<table><thead><tr><th>Estação<th>Temperatura<th>Umidade<th>Vento<th>Medido às</thead><tbody>
${leituras.map((l) => `<tr><th>${limpar(l.estacao)}<td>${l.temperatura} °C<td>${l.umidade}%<td>${l.vento} km/h<td>${hora(l.medidaEm)}${l.antiga ? ' (leitura antiga)' : ''}`).join('\n')}
</tbody></table></html>`,
}

export type Formato = keyof typeof formatos
export const nomesDosFormatos = Object.keys(formatos) as Formato[]
```

O conteúdo é o mesmo. Repare no que cada formato faz com as **falhas**:

- **JSON** tem `completo` e `faltando`. Um programa confere os dois sem adivinhar.
- **CSV** põe uma linha para a estação que faltou, com os campos vazios. Se ela sumisse, quem somasse a coluna não notaria.
- **HTML** avisa no topo, com `role="status"`, e marca a leitura antiga ao lado da hora.

`limpar` troca `<` e `&` por códigos inofensivos. Os nomes vêm da nossa lista, e ainda assim passam por ela: a lista de hoje pode vir de um banco amanhã.

## Pedir a planilha

```bash
curl -H 'accept: text/csv' 'http://127.0.0.1:8085/v1/tempo?estacoes=e02,e07,e01'
```

```csv
estacao,temperatura,umidade,vento,medida_em,situacao
e01,16,41,1,2026-12-28T09:35:00.000Z,atual
e02,17,42,2,2026-12-28T09:35:00.000Z,atual
e07,,,,,sem resposta
```

Pedimos `e02,e07,e01` e veio em ordem. O servidor arruma a lista antes de tudo, para que pedidos iguais escritos de jeitos diferentes usem a mesma cópia guardada.

## Quando não há acordo

Quem pede só `image/png` recebe **406**, com a lista do que existe. É mais útil do que mandar um JSON que o programa não vai saber abrir.

## O cabeçalho que segura tudo

Entre o servidor e o cliente pode haver um cache no caminho, como uma **CDN**, uma rede que guarda cópias perto das pessoas. Ela guarda pelo endereço. E o endereço dos três formatos é o mesmo.

**O estrago sem Vary**

```fluxo
Ana pede a página HTML | a CDN guarda
Um programa pede JSON | mesmo endereço
A CDN acha a cópia | e entrega HTML
O programa quebra | o servidor nem soube do pedido
```

`Vary: Accept, Accept-Encoding` avisa: "a resposta muda conforme estes cabeçalhos, guarde uma cópia para cada".

> [!nao] Confiar que a CDN respeita
>
> Nem todas levam em conta qualquer `Vary`. Algumas só entendem `Accept-Encoding`. Leia a documentação da sua antes de publicar, ou use um endereço por formato.

> [!atencao] Endereço separado também é bom
>
> `/tempo.csv` pode ser colado num e-mail e aberto no navegador. Com `Accept`, não dá. Se as pessoas trocam links entre si, ofereça os dois.
