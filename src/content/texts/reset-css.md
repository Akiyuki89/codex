Antes do seu CSS, o navegador aplica o dele: margem no `body`, títulos grandes, campos com outra fonte. O **reset** deixa essa base previsível.

```css
@layer reset {
  *, *::before, *::after { box-sizing: border-box; }

  * { margin: 0; }

  html { -webkit-text-size-adjust: none; text-size-adjust: none; }

  body { min-height: 100svh; line-height: 1.5; }

  img, picture, video, canvas, svg { display: block; max-width: 100%; }
  img, video { height: auto; }

  input, button, textarea, select { font: inherit; }

  p, h1, h2, h3, h4, h5, h6 { overflow-wrap: break-word; }

  h1, h2, h3 { line-height: 1.15; text-wrap: balance; }
}
```

- **`box-sizing`:** a largura que você escreve é a que aparece.
- **`margin: 0`:** você decide os espaços, e não o navegador.
- **`display: block` nas imagens:** tira o vão embaixo delas.
- **`font: inherit`:** campos usam a fonte da página.
- **`text-size-adjust`:** impede o celular de aumentar o texto sozinho ao girar a tela.

## Reset ou normalize?

- **Reset:** apaga os estilos do navegador e deixa você começar do zero.
- **Normalize:** mantém os estilos e corrige só as diferenças.

Hoje os navegadores são bem parecidos, então um reset curto costuma bastar.

> [!nao] Apagar o foco
>
> Resets antigos traziam `*:focus { outline: none }`. Isso deixa quem usa teclado perdido. Remova.

> [!atencao] Listas sem marcador
>
> `list-style: none` faz o Safari deixar de anunciar a lista para o leitor de tela. Se ela for importante, ponha `role="list"` no HTML.

Se você usa Tailwind, ele já traz um reset próprio, o Preflight.
