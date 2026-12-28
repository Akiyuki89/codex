> [!definicao]
>
> Uma **Server Action** é uma função do servidor que um formulário chama. Ela grava e, em seguida, diz quais cópias prontas **deixaram de valer**.

> [!analogia] A lousa e os cardápios impressos
>
> O preço da sopa mudou. Na **lousa** da entrada, o garçom apaga e escreve na mesma hora, porque você está olhando para ela. Os **cardápios impressos** nas mesas são trocados aos poucos. Por alguns minutos alguém lê o preço antigo, e tudo bem.

```animacao
lousa-e-cardapio-next
```

## Duas formas de derrubar uma cópia

| | `updateTag` | `revalidateTag(…, 'max')` |
| --- | --- | --- |
| Quem chega depois | Espera a cópia nova | Recebe a antiga, e a nova é feita ao fundo |
| Bom para | O que a pessoa acabou de mudar | Listas, vitrines, totais |
| Aqui | A ficha do restaurante | A busca |

Usar `updateTag` em tudo parece mais correto e sai caro. Cada avaliação jogaria fora as 540 buscas guardadas, e o próximo visitante de cada uma esperaria.

## As actions

```ts src/acoes.ts
'use server'

import { redirect } from 'next/navigation'
import { RegraQuebrada } from './dominio/avaliacao.ts'
import { conferirSenha } from './infra/senhas.ts'
import { banco, casos, limiteDeEntrada } from './montar.ts'
import { abrirSessao, exigirPessoa } from './sessao.ts'

export type Estado = { erro?: string; pronto?: string } | null

// Cada função daqui é um endereço público: qualquer um pode chamá-la com o que quiser.
const campo = (dados: FormData, nome: string) => String(dados.get(nome) ?? '')

async function tentar(fazer: () => Promise<void>, pronto: string): Promise<Estado> {
  try {
    await fazer()
    return { pronto }
  } catch (erro) {
    if (erro instanceof RegraQuebrada) return { erro: erro.message }
    throw erro // o resto é defeito nosso: vai para o registro, e não para a tela
  }
}

export async function avaliar(_: Estado, dados: FormData): Promise<Estado> {
  const pessoa = await exigirPessoa()
  return tentar(() => casos.avaliar(pessoa, campo(dados, 'slug'), Number(campo(dados, 'nota')), campo(dados, 'texto')), 'Avaliação publicada.')
}

export async function mudarFicha(_: Estado, dados: FormData): Promise<Estado> {
  const pessoa = await exigirPessoa()
  const ficha = { descricao: campo(dados, 'descricao'), preco: Number(campo(dados, 'preco')) }
  return tentar(() => casos.mudarFicha(pessoa, campo(dados, 'slug'), ficha), 'Ficha atualizada.')
}

export async function entrar(_: Estado, dados: FormData): Promise<Estado> {
  const id = campo(dados, 'pessoa').toLowerCase()
  if (!limiteDeEntrada.deixaPassar(id)) return { erro: 'Muitas tentativas. Espere um minuto.' }
  const achada = banco.prepare('SELECT senha FROM pessoas WHERE id = ?').get(id) as { senha: string } | undefined
  // Sem pessoa, confere contra uma senha qualquer: o tempo de resposta não revela quem tem conta.
  const certa = await conferirSenha(campo(dados, 'senha'), achada?.senha ?? `${'00'.repeat(16)}:${'00'.repeat(32)}`)
  if (!certa || !achada) return { erro: 'Pessoa ou senha não conferem.' }
  await abrirSessao(id)
  redirect('/painel')
}
```

- **`exigirPessoa`** é a primeira linha de quem grava. A action pode ser chamada por fora da página, com os dados que o atacante quiser.
- **`slug` vem do formulário**, então é só um pedido. Quem confere o dono é o caso de uso.
- **`tentar`** separa dois mundos. `RegraQuebrada` é um recado para a pessoa. Qualquer outro erro é nosso, e mostrar a mensagem dele poderia revelar um nome de tabela.

O Next.js já recusa actions vindas de outro site, comparando a origem do pedido. Isso protege contra uma página alheia que tente avaliar no seu nome.

## O formulário

```tsx src/Formulario.tsx
'use client'

import { useActionState, type ReactNode } from 'react'
import type { Estado } from './acoes.ts'

type Props = { acao: (antes: Estado, dados: FormData) => Promise<Estado>; botao: string; children: ReactNode }

/** Envia sem recarregar a página, trava o botão no caminho e mostra o que a regra respondeu. */
export function Formulario({ acao, botao, children }: Props) {
  const [estado, enviar, enviando] = useActionState(acao, null)
  return (
    <form action={enviar} className="caixa">
      {children}
      <button disabled={enviando}>{enviando ? 'Enviando…' : botao}</button>
      <output role="status">{estado?.erro ?? estado?.pronto}</output>
    </form>
  )
}
```

```tsx app/r/[slug]/Avaliar.tsx
import { avaliar } from '../../../src/acoes.ts'
import { Formulario } from '../../../src/Formulario.tsx'

export function Avaliar({ slug, antes }: { slug: string; antes?: { nota: number; texto: string } }) {
  return (
    <Formulario acao={avaliar} botao={antes ? 'Trocar minha avaliação' : 'Avaliar'}>
      <input type="hidden" name="slug" value={slug} />
      <label>
        Nota{' '}
        <select name="nota" defaultValue={antes?.nota ?? 5}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <textarea name="texto" aria-label="Como foi?" placeholder="Como foi?" maxLength={500} defaultValue={antes?.texto} />
    </Formulario>
  )
}
```

O [`useActionState`](/conceitos/use-action-state) guarda a resposta e diz se o envio está em andamento. Este é o **único** componente nosso que vai para o navegador. A página da avaliação, a lista e o painel são montados no servidor.

## A prova

O teste abre dois navegadores. Uma pessoa avalia, e a outra, que já tinha visto a página, recarrega:

```ts testes/navegador.test.ts
await pagina.getByLabel('Nota').selectOption('1')
await pagina.getByLabel('Como foi?').fill('Sopa fria em noite fria.')
await pagina.getByRole('button', { name: 'Avaliar' }).click()
await pagina.locator('blockquote', { hasText: 'Sopa fria' }).waitFor()
await pagina.getByText('em 61 avaliações').waitFor()
await visitante.reload()
await visitante.locator('blockquote', { hasText: 'Sopa fria' }).waitFor()
```

O primeiro `blockquote` prova que quem escreveu vê o que escreveu. O último prova que a cópia compartilhada também foi trocada.

> [!nao] Etiqueta larga demais
>
> Se toda leitura usasse `cacheTag('restaurantes')`, uma avaliação numa cantina derrubaria as duas mil fichas. A etiqueta tem o **tamanho do que muda**: uma por restaurante, e uma para as listas.

> [!atencao] Uma cópia por servidor
>
> Por padrão, o que o `"use cache"` guarda na hora do pedido fica na memória do processo. Com dois servidores, a etiqueta derrubada em um continua valendo no outro. Nesse caso é preciso um [cache compartilhado](/conceitos/varias-instancias-do-nextjs).
