> [!definicao]
>
> `commandfor` diz **em quem** o botão age, com o `id` do elemento. `command` diz **o que** ele faz. Para diálogos e popovers, dispensa JavaScript.

> [!nao] Antes
>
> ```html
> <button id="abrir">Ajuda</button>
> <script>
>   abrir.onclick = () =>
>     ajuda.showModal();
> </script>
> ```

> [!sim] Agora
>
> ```html
> <button commandfor="ajuda"
>         command="show-modal">
>   Ajuda
> </button>
> ```

O botão funciona assim que o HTML chega, mesmo antes de o JavaScript carregar.

```html-vivo altura=220
<button type="button" commandfor="dica" command="toggle-popover">
  Mostrar ou esconder
</button>
<button type="button" commandfor="dica" command="hide-popover">
  Só esconder
</button>

<p id="dica" popover="manual">Deixe a massa descansar por 40 minutos.</p>
```

```css-oculto
#dica { margin: auto auto 24px; padding: 14px 18px; border: 1px solid #b9c3cf; border-radius: 10px; }
```

## Os comandos prontos

| `command` | Age em | O que faz |
| --- | --- | --- |
| `show-modal` | `dialog` | Abre como modal |
| `close` | `dialog` | Fecha |
| `request-close` | `dialog` | Pede para fechar, e o JavaScript pode impedir |
| `show-popover` | popover | Abre |
| `hide-popover` | popover | Fecha |
| `toggle-popover` | popover | Alterna |

## Comandos seus

Comece o nome com `--`. O elemento recebe um evento `command`, e você decide o que acontece.

```html
<button commandfor="foto" command="--girar">Girar</button>
<img id="foto" src="pao.jpg" alt="Pão fatiado">

<script>
  foto.addEventListener("command", (evento) => {
    if (evento.command === "--girar") foto.style.rotate = "90deg";
  });
</script>
```

> [!atencao] Só em button, e com type
>
> Os atributos funcionam apenas no `<button>`. Dentro de um formulário, escreva também `type="button"`.

Para popover, `popovertarget` faz o mesmo e é mais antigo. O `command` tem a vantagem de servir também para `dialog` e para ações suas.

## Suporte

Funciona em todos os navegadores desde dezembro de 2025, quando chegou ao Safari 26.2. Para versões anteriores, há um polyfill.
