Quando a cor de fundo vem do usuário ou de um tema, você não sabe se o texto deve ser preto ou branco. O `contrast-color()` escolhe.

```css-vivo
.etiqueta {
  background: var(--cor);
  color: contrast-color(var(--cor));
}
```

```html-vivo
<span class="etiqueta" style="--cor: #fde047">Amarelo</span>
<span class="etiqueta" style="--cor: #1e3a8a">Azul</span>
<span class="etiqueta" style="--cor: #0f766e">Verde</span>
<span class="etiqueta" style="--cor: #f9a8d4">Rosa</span>
```

```css-oculto
.etiqueta { display: inline-block; padding: 8px 14px; border-radius: 99px; font-weight: 600; }
```

> [!atencao] Ele não garante a leitura
>
> A função escolhe **a melhor das duas**, preto ou branco. Com um fundo de tom médio, a melhor ainda pode cansar em texto pequeno. Evite fundos médios atrás de texto.

## Pode usar?

Funciona em todos os navegadores principais desde abril de 2026. Para versões antigas, defina uma cor antes, que será usada se a função não existir:

```css
.etiqueta { color: white; }

@supports (color: contrast-color(red)) {
  .etiqueta { color: contrast-color(var(--cor)); }
}
```

O `@supports` é necessário aqui. Com `var()` no meio, o navegador antigo só descobre o erro tarde demais e não volta para a linha anterior.
