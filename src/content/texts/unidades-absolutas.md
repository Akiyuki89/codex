Unidades absolutas têm tamanho fixo entre si: não dependem da fonte nem da janela.

## O pixel do CSS

Na tela, a única que se usa no dia a dia é o `px`. Mas ele **não é um ponto físico** da tela. É uma medida de referência: 1 `px` = 1/96 de polegada.

Um celular com densidade 3x desenha cada `px` com 3 × 3 pontos físicos. Por isso um botão de 48 px tem um tamanho parecido em qualquer aparelho, só que mais nítido nas telas densas.

> [!analogia]
>
> O `px` é como o “ponto” de um jogo de tabuleiro: vale o mesmo para todo mundo, mesmo que cada tabuleiro seja impresso com mais ou menos detalhes.

## Todas elas

| Unidade | Nome | Vale |
| --- | --- | --- |
| `px` | Pixel | 1/96 de polegada |
| `in` | Polegada | 96 px |
| `cm` | Centímetro | Cerca de 37,8 px |
| `mm` | Milímetro | Cerca de 3,78 px |
| `pt` | Ponto | 1/72 de polegada, ou cerca de 1,33 px |
| `pc` | Pica | 1/6 de polegada, ou 16 px |

Não espere medir a tela com uma régua: 1 `cm` no CSS raramente tem 1 cm de verdade em um monitor. Na **impressão**, sim.

```css
@media print {
  body { font-size: 12pt; }
  @page { margin: 2cm; }
}
```

## Quando usar px

> [!sim] Boa escolha para:
>
> - Bordas e linhas finas
> - Sombras
> - Detalhes que não devem crescer com a fonte

> [!nao] Evite em:
>
> - Tamanho de texto: quem aumenta a fonte padrão do navegador não é atendido. Use [`rem`](/conceitos/em-e-rem)
> - Largura fixa de blocos grandes
