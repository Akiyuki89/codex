> [!definicao]
>
> O **ETag** é uma marca curta calculada a partir do conteúdo. O cliente guarda a resposta com o selo e, na volta, pergunta: "ainda é este?". Se for, o servidor responde **304**, que quer dizer "nada mudou", e não manda mais nada.

> [!analogia] A figurinha repetida
>
> Trocando figurinhas, você não mostra a sua inteira. Fala o número: "**tenho a 214**". O amigo confere e diz "é essa mesmo", e ninguém precisa entregar nada. O número é o selo.

```animacao
figurinha-repetida-api-tempo
```

## O código

```ts src/http/representacao.ts
import { createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { brotliCompress, constants, gzip } from 'node:zlib'
import type { Painel } from '../aplicacao/painel.ts'
import { PRAZOS } from '../dominio/leitura.ts'
import { Recentes } from '../infra/recentes.ts'
import { type Formato, formatos } from './formatos.ts'

const comBrotli = promisify(brotliCompress)
const compressores = {
  br: (corpo: Buffer) => comBrotli(corpo, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
  gzip: promisify(gzip) as (corpo: Buffer) => Promise<Buffer>,
}
export type Codificacao = keyof typeof compressores | 'identity'
export const codificacoes = Object.keys(compressores) as (keyof typeof compressores)[]

export interface Representacao {
  etag: string
  corpo: Buffer
  codificacao: Codificacao
}

const prontas = new Recentes<Promise<Representacao>>(500)

/** Escreve e comprime uma vez só por conteúdo. Pedidos seguintes levam a mesma cópia. */
export function representar(painel: Painel, formato: Formato, codificacao: Codificacao): Promise<Representacao> {
  const conteudo = [...painel.leituras.map((l) => `${l.estacao}@${l.medidaEm}${l.antiga ? '!' : ''}`), ...painel.faltando.map((f) => `${f.estacao}?${f.motivo}`)]
  return prontas.obter(`${formato} ${codificacao} ${conteudo.join()}`, async () => {
    let corpo: Buffer = Buffer.from(formatos[formato](painel))
    if (corpo.length < 1000) codificacao = 'identity' // pequeno demais para valer a pena
    if (codificacao !== 'identity') corpo = await compressores[codificacao](corpo)
    // Cada versão tem o seu selo: comprimida e sem comprimir são bytes diferentes.
    return { corpo, codificacao, etag: `"${createHash('sha256').update(corpo).digest('base64url').slice(0, 22)}"` }
  })
}

/** O cliente mandou os selos que já tem. Algum é este? */
export function jaTem(ifNoneMatch: string | undefined, etag: string): boolean {
  if (!ifNoneMatch) return false
  return ifNoneMatch.trim() === '*' || ifNoneMatch.split(',').some((e) => e.trim().replace(/^W\//, '') === etag)
}

/** Conteúdo inteiro e atual pode ser guardado. O resto, por poucos segundos. */
export function regraDeCache({ faltando, leituras }: Painel): string {
  if (faltando.length > 0 || leituras.some((l) => l.antiga)) return 'public, max-age=5'
  return `public, max-age=${PRAZOS.fresca}, stale-while-revalidate=${PRAZOS.morna}, stale-if-error=${PRAZOS.emergencia}`
}
```

Para onde olhar:

- **O selo é feito dos bytes finais.** A versão com brotli e a sem compressão têm selos diferentes, porque são bytes diferentes.
- **`jaTem` entende uma lista** e ignora o prefixo `W/`, que alguns servidores do caminho acrescentam.
- **A chave da cópia é o conteúdo**: estação, hora da medida e aviso de antiga. Enquanto nada muda, ninguém escreve nem comprime de novo.
- **Guardamos a promessa.** Se vinte pedidos chegam juntos, a compressão acontece uma vez.

## O que não pode ir no corpo

A tentação é pôr `"idade": 37` no JSON. No segundo seguinte seria 38, o selo mudaria, e o 304 **nunca mais aconteceria**.

O que muda a cada segundo vai no cabeçalho, em `Age`. No corpo fica a hora da medida, que não anda.

## O recado do Cache-Control

```http
Cache-Control: public, max-age=60, stale-while-revalidate=120, stale-if-error=3600
Age: 2
```

| Pedaço | Em português |
| --- | --- |
| `public` | Caches do caminho podem guardar |
| `max-age=60` | Vale por 60 segundos |
| `stale-while-revalidate=120` | Por mais 120, use a velha enquanto busca a nova |
| `stale-if-error=3600` | Se eu cair, use a velha por até uma hora |
| `Age: 2` | Ela já saiu da estação há 2 segundos |

`Age` desconta. O cliente sabe que restam 58 segundos, e não 60. Sem ele, cada cache do caminho recomeçaria a contagem, e o dado envelheceria escondido.

São as mesmas quatro fases da nossa gaveta, contadas para o mundo. Navegadores e CDNs que entendem essas palavras passam a trabalhar por nós.

**Resposta incompleta ou antiga** leva só `max-age=5`. Guardar por um minuto a resposta em que falta uma estação seria espalhar a falha.

## Contar de onde veio

`Cache-Status: tempo; hit; ttl=58` diz que a resposta veio da gaveta e que faltam 58 segundos. É um cabeçalho padronizado, feito para investigar. Quem reclama "está desatualizado" pode mandar essa linha, e metade da investigação está pronta.

Existia um cabeçalho `Warning` para avisar de resposta velha. Ele foi aposentado do padrão. O aviso, hoje, é `Age` e o que você escrever no corpo.

## Comprimir com medida

Comprimimos o JSON das quarenta estações, de 4.504 bytes, quinhentas vezes em cada nível:

| Compressão | Tamanho | Tempo por resposta |
| --- | --- | --- |
| Nenhuma | 4.504 bytes | zero |
| gzip | 507 bytes | 0,13 ms |
| brotli, nível 5 | 341 bytes | 0,14 ms |
| brotli, nível 11 | 326 bytes | 4,2 ms |

O nível 11 é o **padrão** do Node quando ninguém escolhe. Ele foi pensado para arquivos comprimidos uma vez e servidos por meses. Numa resposta que muda a cada minuto, são trinta vezes mais trabalho por 15 bytes.

Abaixo de mil bytes, nem comprimimos. O ganho cabe no mesmo pacote de rede.

> [!nao] Selo feito da hora do servidor
>
> Usar o relógio como selo faz cada resposta parecer nova. Com duas cópias do servidor, os selos nunca batem. Selo se faz do conteúdo.

> [!atencao] O 304 poupa rede, e não trabalho
>
> O servidor monta o painel e confere o selo do mesmo jeito. Com 341 bytes de corpo, a economia é pequena. Com imagens ou relatórios grandes, é enorme.
