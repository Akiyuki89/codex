A **viewport** é a área visível da janela. Estas unidades são porcentagens dela.

- **`vw`:** 1% da largura.
- **`vh`:** 1% da altura.
- **`vmin`:** 1% do menor lado.
- **`vmax`:** 1% do maior lado.

```css-vivo altura=200
.faixa { width: 50vw; height: 50vh; background: #0f766e; color: white; }
```

```html-vivo
<div class="faixa">Metade da largura e metade da altura da janela</div>
```

## O corte no celular

No celular, a barra de endereço some quando a pessoa rola. O `100vh` conta a tela **sem** a barra. Com ela visível, sobra conteúdo escondido embaixo, e costuma ser justo o botão.

```animacao
tela-cheia-no-celular
```

## As três alturas

| Unidade | Considera | Use para |
| --- | --- | --- |
| `svh` | A barra visível: a menor altura | Tela cheia que não pode cortar nada |
| `lvh` | A barra escondida: a maior altura | Fundos decorativos |
| `dvh` | O estado atual, e muda junto com a barra | Painéis e menus que ocupam a tela |

```css
.entrada {
  min-height: 100svh;
}
```

> [!atencao] O dvh muda enquanto a pessoa rola
>
> O layout se reajusta no meio do gesto. Em seções grandes da página, prefira `svh`, que fica parado.

## Outros cuidados

- **`100vw` pode criar rolagem lateral:** no computador, ele costuma incluir a barra de rolagem. Para ocupar a largura toda, `width: 100%` basta.
- **Texto só em `vw` não cresce com o zoom:** combine com `rem`, como em [Tipografia fluida](/conceitos/tipografia-fluida).

Essas variantes também existem para a largura (`svw`, `lvw`, `dvw`) e funcionam em todos os navegadores principais desde 2022.
