`@font-face` ensina ao navegador **onde está** o arquivo da fonte e **como chamá-la**.

```css
@font-face {
  font-family: "Inter";
  src: url("/fontes/inter.woff2") format("woff2");
  font-weight: 100 900;      /* fonte variável: todos os pesos */
  font-style: normal;
  font-display: swap;
}

body { font-family: "Inter", system-ui, sans-serif; }
```

O **WOFF2** é compactado e funciona em todos os navegadores atuais. TTF, WOFF, EOT e SVG só eram necessários para navegadores antigos.

## Enquanto a fonte não chega

```animacao
carregamento-da-fonte
```

| `font-display` | O que acontece |
| --- | --- |
| `block` | Esconde o texto por até uns 3 segundos |
| `swap` | Mostra a reserva na hora e troca depois |
| `fallback` | Espera pouco, mostra a reserva e troca só se for logo |
| `optional` | Usa a fonte só se ela chegar quase na hora |

> [!atencao] A troca pode empurrar a página
>
> Se a reserva tiver outro tamanho, o texto muda de lugar quando a fonte chega. Ajuste a reserva com `size-adjust` em um `@font-face` próprio, ou use `optional`.

## Deixar leve

- **Poucos arquivos:** dois pesos costumam bastar. Ou uma fonte variável.
- **Só os caracteres usados:** um arquivo com o alfabeto latino é bem menor que o completo.
- **Fonte no seu servidor:** evita uma conexão a mais e não expõe o visitante a terceiros.
- **`preload` na principal:** o navegador já começa a baixar.

```html
<link rel="preload" href="/fontes/inter.woff2"
      as="font" type="font/woff2" crossorigin />
```

O `crossorigin` é obrigatório, mesmo para uma fonte do seu próprio site. Sem ele, o arquivo é baixado duas vezes.
