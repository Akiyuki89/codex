> [!definicao]
>
> **UTMs** são **parâmetros no fim do endereço** que dizem de onde a visita veio. Você escolhe o texto, e a ferramenta de análise lê quando a página abre.

> [!analogia] Os potes da despensa
>
> A avó etiqueta cada pote: “farinha”, “fubá”, “polvilho”. Funciona, até o neto ajudar e escrever “Farinha”, “farinha trigo” e “far.”. Agora são quatro potes da mesma coisa, e ninguém sabe quanto há na despensa. **A etiqueta só organiza quando todos escrevem igual.**

```animacao
potes-da-despensa-trafego
```

## Os parâmetros

| Parâmetro | Responde | Exemplo |
| --- | --- | --- |
| `utm_source` | Quem mandou a visita? | `google`, `instagram`, `boletim` |
| `utm_medium` | Por qual tipo de canal? | `cpc`, `paid_social`, `email` |
| `utm_campaign` | Qual campanha? | `volta-as-aulas` |
| `utm_content` | Qual peça ou botão? | `video-coador-a` |
| `utm_term` | Qual palavra ou público? | `cafe-em-graos` |

Use sempre os três primeiros. Os outros dois ajudam a comparar peças. Existe também `utm_id`, com o código da campanha, que liga a visita ao custo dela em algumas ferramentas.

## Montar e ler com código

```ts etiqueta.ts
const link = new URL('https://loja.example/caderno')
link.searchParams.set('utm_source', 'google')
link.searchParams.set('utm_medium', 'cpc')
link.searchParams.set('utm_campaign', 'volta-as-aulas')
link.searchParams.set('utm_term', 'caderno & lápis')
console.log(link.href)

const visita = new URL(link.href).searchParams
console.log(visita.get('utm_campaign'))
console.log(visita.get('utm_term'))
```

```bash
node etiqueta.ts
```

```text
https://loja.example/caderno?utm_source=google&utm_medium=cpc&utm_campaign=volta-as-aulas&utm_term=caderno+%26+l%C3%A1pis
volta-as-aulas
caderno & lápis
```

O `searchParams` cuida de espaço, acento e `&`. Quem junta textos com `+` manda um `&` solto, e a etiqueta termina no meio.

## O padrão de nomes

Combine **antes** e escreva onde todos vejam:

- Tudo em minúsculas, sem acento, com hífen no lugar do espaço.
- Uma lista fechada de origens e de tipos de canal.
- Data só quando ajudar: `2026-11-natal`.

Uma função pequena garante o acordo:

```ts padrao.ts
const canais = ['cpc', 'paid_social', 'email', 'afiliado']

function limpar(texto: string) {
  return texto
    .normalize('NFD').replace(/\p{M}/gu, '')
    .trim().toLowerCase().replace(/\s+/g, '-')
}

function montar(pagina: string, source: string, medium: string, campaign: string) {
  if (!canais.includes(medium)) throw new Error(`canal fora do padrão: ${medium}`)
  if ([source, campaign].some((t) => t.includes('@'))) throw new Error('parece dado pessoal')
  const url = new URL(pagina)
  url.searchParams.set('utm_source', limpar(source))
  url.searchParams.set('utm_medium', medium)
  url.searchParams.set('utm_campaign', limpar(campaign))
  return url.href
}

console.log(montar('https://loja.example/cafe', 'Google ', 'cpc', 'Café da Manhã'))
for (const medium of ['CPC', 'email']) {
  try {
    console.log(montar('https://loja.example/', 'boletim', medium, 'ana@loja.example'))
  } catch (erro) {
    console.log('recusado:', (erro as Error).message)
  }
}
```

```bash
node padrao.ts
```

```text
https://loja.example/cafe?utm_source=google&utm_medium=cpc&utm_campaign=cafe-da-manha
recusado: canal fora do padrão: CPC
recusado: parece dado pessoal
```

## O que a UTM não faz

- **Não prova nada.** É texto público: qualquer um copia o link e muda a etiqueta.
- **Não identifica o clique.** Mil pessoas usam o mesmo link. Para isso existem os [click IDs](/conceitos/click-ids).
- **Não sobrevive sozinha.** Se a pessoa sai e volta outro dia sem a etiqueta, só resta o que você guardou.

## Quando usar

> [!sim] Todo link que sai de casa
>
> Anúncio, e-mail, parceiro, código QR em cartaz, link da biografia.

> [!nao] Links dentro do próprio site
>
> Um banner interno com UTM **apaga** a origem real: a visita do Google vira “visita do banner”.

## O erro mais comum

Pôr dado pessoal no endereço: `?email=ana@...`. O endereço fica no histórico, nos registros do servidor e nas ferramentas de terceiros que leem a página. Use só nomes de campanha.

> [!atencao] Teste o link final
>
> Alguns redirecionamentos e encurtadores descartam o que vem depois do `?`. Clique no link do anúncio e olhe a barra de endereço **na última página**. Se a UTM sumiu, o relatório vai dizer “direto”. Veja [redirecionamentos](/conceitos/redirecionamentos-e-varios-dominios).
