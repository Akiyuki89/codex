Em árabe e hebraico, lê-se da direita para a esquerda. Um `margin-left` ficaria do lado errado. As propriedades lógicas dizem **início e fim**, e o navegador escolhe o lado.

- **`inline`:** a direção do texto. Em português, horizontal.
- **`block`:** a direção em que as linhas se empilham. Em português, vertical.

```css-vivo
.aviso {
  border-inline-start: 6px solid #0f766e;
  padding-inline-start: 14px;
}
```

```html-vivo
<p class="aviso">Em português, a barra fica à esquerda.</p>
<p class="aviso" dir="rtl" lang="ar">مرحبا بالعالم</p>
```

O mesmo CSS serviu para os dois.

## Tradução rápida

| Física | Lógica |
| --- | --- |
| `width` | `inline-size` |
| `height` | `block-size` |
| `margin-left` | `margin-inline-start` |
| `padding-top` e `padding-bottom` | `padding-block` |
| `left` e `right` | `inset-inline` |
| `text-align: left` | `text-align: start` |
| `border-top-left-radius` | `border-start-start-radius` |

> [!sim] Úteis mesmo em um idioma só
>
> `margin-inline: auto` centraliza um bloco sem mexer nas margens de cima e de baixo. `padding-block: 12px` ajusta só cima e baixo.

> [!atencao] Nem tudo deve virar
>
> Sombras, a posição de um logotipo e o sentido de um vídeo costumam continuar iguais. Já setas de “próximo” precisam ser invertidas.

As principais funcionam em todos os navegadores desde 2021.
