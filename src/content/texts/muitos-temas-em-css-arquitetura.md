> [!definicao]
>
> Em CSS, **arquitetura limpa** é uma tradução: não há regra de negócio aqui. O princípio que aproveitamos é o das dependências. **O que muda pouco fica no centro**, e o que muda muito depende dele, nunca o contrário.

> [!analogia] Os andares do bolo
>
> A massa vai primeiro, depois o recheio, a cobertura e a cereja. Ninguém põe a cobertura **embaixo** da massa e tenta consertar com mais cobertura. No CSS comum, é o que se faz: a regra errada aparece, e alguém joga outra mais forte por cima.

```animacao
andares-do-bolo-css
```

## A ordem, escrita uma vez

```css estilos/estufa.css
/* A ordem é decidida uma vez, aqui. Camada de baixo nunca vence a de cima. */
@layer base, tokens, leiaute, componentes, ajustes;

@import url('base.css') layer(base);
@import url('tokens/paleta.css') layer(tokens);
@import url('tokens/temas.css') layer(tokens);
@import url('leiaute/pilha.css') layer(leiaute);
@import url('leiaute/grade.css') layer(leiaute);
@import url('leiaute/pagina.css') layer(leiaute);
@import url('componentes/botao.css') layer(componentes);
@import url('componentes/campo.css') layer(componentes);
@import url('componentes/etiqueta.css') layer(componentes);
@import url('componentes/medidor.css') layer(componentes);
@import url('componentes/vaso.css') layer(componentes);
@import url('componentes/janela.css') layer(componentes);
@import url('ajustes.css') layer(ajustes);
```

A primeira linha decide tudo. Uma regra de `componentes` vence uma de `base` **mesmo que o seletor dela seja mais fraco**. Sem camadas, `body main article.vaso` ganharia de `.vaso`, e alguém responderia com `!important`.

| Camada | Trabalho | Pode usar |
| --- | --- | --- |
| `base` | Zerar diferenças entre navegadores | Decisões |
| `tokens` | Tintas e decisões | Ninguém |
| `leiaute` | Arrumar peças no espaço | Decisões |
| `componentes` | Desenhar cada peça | Decisões |
| `ajustes` | Exceções com motivo | Tudo |

Um **token** é um valor com nome. `--marca` é um token: a decisão “esta é a cor da marca”.

## A base

```css estilos/base.css
*, ::before, ::after { box-sizing: border-box; }
* { margin: 0; }

html {
  font: 100% / 1.55 system-ui, sans-serif;
  color: var(--texto);
  background: var(--fundo);
}

h1, h2, h3 { line-height: 1.2; text-wrap: balance; }
p { text-wrap: pretty; }
img, svg { display: block; max-width: 100%; }
button, input, select { font: inherit; color: inherit; }

:focus-visible { outline: 3px solid var(--foco); outline-offset: 2px; }
```

É curta de propósito. Como a camada está embaixo, qualquer componente passa por cima, sem disputa.

## As exceções

```css estilos/ajustes.css
/* Exceções. Se este arquivo crescer, falta um componente ou um token. */
.so-leitor {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (forced-colors: active) {
  .medidor { border: 1px solid CanvasText; }
  .medidor::before { background: Highlight; forced-color-adjust: none; }
}

@media print {
  .botao, .campo { display: none; }
}
```

`forced-colors` acontece quando a pessoa manda o sistema usar **as cores dela**. O navegador apaga nossos fundos, e o medidor viraria um retângulo vazio. `Highlight` e `CanvasText` são as cores que ela escolheu.

## Quem vigia

Combinado que ninguém confere dura até a primeira sexta-feira corrida. Este programa lê os arquivos e aponta quem passou do limite:

```js ferramentas/conferir.js
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ler = (arquivo) => readFileSync(arquivo, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const nomes = (css, molde) => new Set([...css.matchAll(molde)].map((m) => m[1]))

/** As regras de quem pode conhecer quem, escritas como um programa. Devolve as violações. */
export function conferir(raiz = 'estilos') {
  const falhas = []
  const paleta = nomes(ler(join(raiz, 'tokens/paleta.css')), /(--[\w-]+)\s*:/g)
  const decisoes = nomes(ler(join(raiz, 'tokens/temas.css')), /(--[\w-]+)\s*:/g)

  for (const pasta of ['leiaute', 'componentes']) {
    for (const arquivo of readdirSync(join(raiz, pasta))) {
      const nome = arquivo.replace('.css', '')
      const css = ler(join(raiz, pasta, arquivo))
      const falhar = (motivo) => falhas.push(`${pasta}/${arquivo}: ${motivo}`)

      for (const token of nomes(css, /var\((--[\w-]+)/g)) {
        const publico = /^--(_|nivel$)/.test(token) || token.startsWith(`--${nome}-`)
        if (paleta.has(token)) falhar(`usa ${token} da paleta; use uma decisão de temas.css`)
        else if (!decisoes.has(token) && !publico) falhar(`usa ${token}, que não existe`)
      }
      if (/#[\da-f]{3,8}\b|\b(oklch|hsl|oklab)\(/i.test(css)) falhar('escreve uma cor à mão')
      if (/!important/.test(css)) falhar('usa !important')
      if (/@media[^{]*width/.test(css)) falhar('pergunta o tamanho da tela; use @container')
      if (/transition:\s*all/.test(css)) falhar('anima tudo; diga quais propriedades')
      if (/#[a-z][^;{}]*\{/i.test(css)) falhar('usa um id como seletor')
    }
  }
  return falhas
}

if (import.meta.main) {
  const falhas = conferir()
  console.log(falhas.join('\n') || 'Nenhuma camada passou do limite.')
  process.exitCode = falhas.length ? 1 : 0
}
```

```bash
npm run conferir
```

```text
Nenhuma camada passou do limite.
```

O teste do projeto cria um componente com cinco erros e confere que os cinco são achados: tinta direta da paleta, token com nome errado, cor escrita à mão, `!important` e `transition: all`. Um vigia que nunca foi testado pode estar dormindo.

> [!nao] `!important` para vencer
>
> Ele resolve hoje e inverte a ordem das camadas: entre regras `!important`, quem vence é a camada **de baixo**. Você ganha a briga e perde a lógica. Se um componente não obedece, a regra está na camada errada.

> [!atencao] Nem tudo precisa disso
>
> Uma página só, com trinta regras, vive bem num arquivo. E, se a equipe já usa Tailwind ou CSS Modules, a ideia das decisões continua valendo, mas a das camadas já vem resolvida de outro jeito.
