## Palavra longa demais

Um link ou um código sem espaços não tem onde quebrar, então vaza.

```css-vivo
.caixa  { width: 180px; border: 2px solid #0f766e; padding: 8px; }
.quebra { overflow-wrap: anywhere; }
```

```html-vivo
<p class="caixa">exemplo.com/um-endereco_muito_comprido_mesmo</p>
<p class="caixa quebra">exemplo.com/um-endereco_muito_comprido_mesmo</p>
```

- **`overflow-wrap`:** quebra a palavra **só se ela não couber**. O nome antigo é `word-wrap`.
- **`word-break: break-all`:** quebra em qualquer letra, mesmo sem precisar. Evite em textos comuns.

## Reticências

Em uma linha, as três propriedades trabalham juntas:

```css-vivo
.uma-linha {
  white-space: nowrap;        /* não quebra */
  overflow: hidden;           /* esconde a sobra */
  text-overflow: ellipsis;    /* põe os três pontos */
}

.duas-linhas {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
```

```html-oculto
<style>p{max-width:260px;background:#ede9fe}</style>
<p class="uma-linha">Um nome de arquivo realmente muito comprido.pdf</p>
<p class="duas-linhas">Um resumo de cartão que ocupa várias linhas e que será cortado depois da segunda, para todos terem a mesma altura.</p>
```

A versão de várias linhas usa um nome antigo, com `-webkit-`, mas funciona em todos os navegadores. A propriedade `line-clamp`, sem prefixo, ainda não funciona sozinha.

> [!atencao] O texto cortado some para quem precisa dele
>
> Garanta outro jeito de ler tudo, como a página do item. Não corte mensagens de erro nem valores.

## Espaços e quebras do HTML

| `white-space` | Junta espaços | Quebra a linha sozinho |
| --- | --- | --- |
| `normal` | Sim | Sim |
| `nowrap` | Sim | Não |
| `pre` | Não | Não |
| `pre-wrap` | Não | Sim |

O `pre-wrap` é ótimo para mostrar um texto que a pessoa digitou, com as quebras dela.

## Hifenização

`hyphens: auto` separa as sílabas com hífen. Para saber as regras, o navegador precisa do idioma: `<html lang="pt-BR">`.
