> [!definicao]
>
> **HTML** (HyperText Markup Language) é a **linguagem de marcação** usada para criar páginas da web. Ela descreve a estrutura e o conteúdo da página.

É a espinha dorsal de todo site. Você marca cada pedaço do texto com uma **tag**, e o navegador entende o que aquele pedaço é: um título, um parágrafo, um link.

```html-vivo
<h1>Padaria da Ana</h1>
<p>Pão quentinho às <strong>6h</strong> e às <strong>16h</strong>.</p>
<a href="#cardapio">Ver o cardápio</a>
```

Repare que o código não diz nada sobre cores nem tamanhos. O navegador já tem um estilo padrão para cada elemento.

## Por que se chama assim?

- **Hypertext:** texto com ligações para outros textos. É o link que transforma páginas soltas em web.
- **Markup:** marcação. As tags marcam o papel de cada parte.
- **Language:** linguagem, com regras de escrita que todo navegador conhece.

## O que dá para fazer com HTML

| Conteúdo | Elementos |
| --- | --- |
| Textos | `h1` a `h6`, `p`, `ul`, `ol` |
| Links | `a` |
| Imagens | `img`, `picture` |
| Tabelas | `table`, `tr`, `td` |
| Formulários | `form`, `input`, `button` |
| Áudio e vídeo | `audio`, `video` |
| Outras páginas dentro da sua | `iframe` |

## HTML, CSS e JavaScript — cada um com o seu trabalho

### HTML

A **estrutura**. Diz o que existe na página e o que cada coisa é.

### CSS

A **aparência**. Define cores, tamanhos, espaços e posições.

### JavaScript

O **comportamento**. Reage a cliques, busca dados e muda a página.

---

> [!analogia]
>
> Em uma casa, o HTML são as paredes e os cômodos. O CSS é a pintura e a decoração. O JavaScript é a parte elétrica: aperta o interruptor, acende a luz.

> [!nao] HTML não é linguagem de programação
>
> Ele não tem variáveis, condições nem repetições. Ele **descreve** o conteúdo. Isso não o torna menos importante: um HTML ruim estraga a página inteira.

> [!atencao] Frames saíram da linguagem
>
> `<frameset>` e `<frame>`, que dividiam a janela em várias páginas, são obsoletos. Hoje se usa CSS para dividir a tela e `<iframe>` para incorporar outra página.
