> [!definicao]
>
> **Filtro na URL** é guardar a busca no próprio endereço, como `/?bairro=porto&ordem=barato`. Não há estado escondido na página: o link **é** a busca.

> [!analogia] A etiqueta na gaveta do arquivo
>
> No arquivo da escola, cada gaveta tem uma etiqueta. Se um escreve “Turma A”, outro “turma a” e outro “T. A”, surgem **três gavetas** para os mesmos papéis, todas quase vazias. A secretária boa tem uma regra de escrita. Uma turma, uma gaveta, e todo mundo acha.

```animacao
etiqueta-da-gaveta-next
```

## A página

```tsx app/page.tsx
import Form from 'next/form'
import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { buscar } from '../src/consultas.ts'
import { BAIRROS, COZINHAS, lerFiltros, paraEndereco, type Filtros } from '../src/dominio/restaurante.ts'

export default function Inicio({ searchParams }: PageProps<'/'>) {
  return (
    <main>
      <h1>Onde vamos comer hoje?</h1>
      <Suspense fallback={<div className="lista" aria-busy="true" />}>
        <Procura searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function Procura({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  const filtros = lerFiltros(await searchParams)
  const { itens, temMais } = await buscar(filtros)
  return (
    <>
      <Campos filtros={filtros} />
      <ul className="lista">
        {itens.map((r, i) => (
          <li key={r.slug}>
            <div className="foto">
              <Image src={r.foto} alt="" fill sizes="(max-width: 540px) 100vw, 260px" loading={i < 4 ? 'eager' : 'lazy'} />
            </div>
            <p>
              <Link href={`/r/${r.slug}`}>{r.nome}</Link>
              <br />
              {r.votos ? `${r.nota.toLocaleString('pt-BR')} de 5 (${r.votos})` : 'Sem avaliações'} · {'$'.repeat(r.preco)}
              <br />
              {r.cozinha}, {r.bairro}
            </p>
          </li>
        ))}
      </ul>
      {itens.length === 0 && <p>Nenhum restaurante com esses filtros.</p>}
      {filtros.pagina > 1 && <Link href={paraEndereco(filtros, { pagina: filtros.pagina - 1 })}>Anterior</Link>}{' '}
      {temMais && <Link href={paraEndereco(filtros, { pagina: filtros.pagina + 1 })}>Próxima</Link>}
    </>
  )
}

function Campos({ filtros }: { filtros: Filtros }) {
  const escolha = (nome: 'bairro' | 'cozinha', opcoes: readonly string[]) => (
    <label>
      {nome}{' '}
      <select name={nome} defaultValue={filtros[nome]}>
        <option value="">todos</option>
        {opcoes.map((opcao) => <option key={opcao}>{opcao}</option>)}
      </select>
    </label>
  )
  return (
    // A key recria os campos quando a pessoa usa o botão Voltar do navegador.
    <Form action="/" key={paraEndereco(filtros)}>
      <input name="texto" type="search" placeholder="Nome" aria-label="Nome" defaultValue={filtros.texto} />
      {escolha('bairro', BAIRROS)}
      {escolha('cozinha', COZINHAS)}
      <label>
        preço{' '}
        <select name="preco" defaultValue={filtros.preco || ''}>
          <option value="">todos</option>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{'$'.repeat(n)}</option>)}
        </select>
      </label>
      <label>
        ordem{' '}
        <select name="ordem" defaultValue={filtros.ordem}>
          <option value="nota">melhor nota</option>
          <option value="barato">mais barato</option>
          <option value="nome">nome</option>
        </select>
      </label>
      <button>Procurar</button>
    </Form>
  )
}
```

- **`Form`**, do `next/form`, transforma os campos em endereço e troca a página **sem recarregar**. Não há `useState` nem `onChange`.
- **`paraEndereco`** monta os links de anterior e próxima mantendo os outros filtros.
- **`loading="eager"`** só nas quatro primeiras fotos. As outras esperam a pessoa rolar.
- **`sizes`** diz a largura real do cartão. Sem ele, o celular baixaria uma foto do tamanho da tela inteira.

## Quantas gavetas existem?

O `"use cache"` guarda uma cópia para **cada combinação de argumentos**. Vale a pena fazer a conta:

| O que entra na chave | Combinações |
| --- | --- |
| 6 bairros × 6 cozinhas × 5 preços × 3 ordens | 540, contando “todos” |
| O mesmo, com o endereço cru e `utm_source` | Sem limite |
| Com texto livre | Sem limite |

As 540 primeiras páginas cabem na memória e atendem quase todo mundo. Por isso o `lerFiltros` joga fora o que não conhece, e a função `buscar` pula o cache quando há texto.

## Dois endereços, uma cópia

```ts testes/regras.test.ts
test('endereços diferentes que pedem o mesmo viram os mesmos filtros', () => {
  const a = lerFiltros({ bairro: 'PORTO', pagina: '1', ordem: 'nota', utm_source: 'jornal' })
  assert.deepEqual(a, lerFiltros({ bairro: ' porto', pagina: '-3', ordem: 'DROP TABLE' }))
  assert.equal(paraEndereco(a), '/?bairro=porto')
  assert.equal(paraEndereco(a, { pagina: 2 }), '/?bairro=porto&pagina=2')
```

O teste também passa `ordem=DROP TABLE`. O valor entraria num `ORDER BY`, onde não dá para usar `?` como nos outros campos. A lista de opções conhecidas resolve: o que não está nela vira o padrão.

## Um limite para a página

`MAX_PAGINA` é 50. Num guia grande, chegar à página 5.000 obrigaria o banco a ler e descartar cento e vinte mil linhas. Ninguém folheia até lá. Só robôs.

> [!nao] Guardar o filtro num useState
>
> A pessoa filtra, abre um restaurante, aperta Voltar e encontra a busca **zerada**. Também não consegue mandar o link para um amigo. O endereço já resolve os dois, e o servidor consegue ler.

> [!atencao] A busca é diferente da ficha
>
> O `searchParams` só existe na hora do pedido, então a lista **nunca** sai pronta do build. O que sai pronto é a moldura, com o título. Os dados vêm da cópia em memória, e a espera é curta, mas existe.
