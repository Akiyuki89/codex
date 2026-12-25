> [!analogia] Faca de cozinha e canivete
>
> A **faca** (CSS) faz tudo, se você souber usar. O **canivete** (Tailwind) está sempre à mão, com as lâminas que mais se usa. O bom cozinheiro tem os dois.

## Lado a lado

| | CSS puro | Sass | Styled Components | Tailwind |
| --- | --- | --- | --- | --- |
| Onde o estilo mora | Arquivo `.css` | Arquivo `.scss` | No componente | No HTML |
| Precisa inventar nomes | Sim | Sim | Dos componentes | Quase nunca |
| Precisa de build | Não | Sim | Sim, na prática | Sim |
| Roda no navegador | Não | Não | Sim | Não |
| Padrão de cores e espaços | Você cria | Você cria | Você cria | Já vem |
| Animação complexa, arte em CSS | Ótimo | Ótimo | Ótimo | Fica difícil de ler |

## Como decidir

```ramos
O que você vai fazer
Aplicação com React, Vue ou similar → Tailwind
Uma página, sem ferramentas → CSS puro
Projeto grande que já usa Sass → continue com Sass
HTML de um CMS → CSS puro ou o plugin prose
Ilustração ou efeito especial → CSS puro, ao lado do que você já usa
```

> [!sim] Os dois juntos
>
> Nada impede. Use as variáveis do tema no seu CSS: `color: var(--color-emerald-700)`. O padrão é um só.

> [!nao] Tailwind para fugir do CSS
>
> `flex`, `sticky` e `z-10` são CSS com nome curto. Quem não sabe por que um `sticky` não gruda vai travar do mesmo jeito. Comece por [O que é CSS](/conceitos/o-que-e-css).
