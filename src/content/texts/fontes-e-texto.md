```css-vivo
.artigo {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.125rem;
  font-weight: 400;
  line-height: 1.6;
  max-width: 45ch;
}
.artigo h3 { font-weight: 700; line-height: 1.2; }
```

```html-vivo
<div class="artigo">
  <h3>Um texto agradável</h3>
  <p>Linhas nem longas nem coladas ajudam a pessoa a não se perder na leitura.</p>
</div>
```

- **`font-family`:** a fonte. O navegador usa a primeira da lista que encontrar.
- **`font-size`:** o tamanho. Prefira `rem`.
- **`font-weight`:** a espessura, de 100 a 900. `400` é normal, e `700`, negrito.
- **`font-style`:** `italic` para itálico.
- **`line-height`:** a altura da linha.

## A lista de reserva

A fonte pode não existir no aparelho. Por isso, termine sempre com uma família genérica.

| Genérica | Aparência |
| --- | --- |
| `serif` | Com serifas, como Georgia |
| `sans-serif` | Sem serifas, como Arial |
| `monospace` | Letras com a mesma largura, para código |
| `system-ui` | A fonte do sistema da pessoa |

Nomes com espaço vão entre aspas: `"Times New Roman"`.

## Altura da linha sem unidade

```css-vivo
.ruim { font-size: 14px; line-height: 20px; }    /* fixa: herda 20px */
.bom  { font-size: 14px; line-height: 1.4; }     /* herda a proporção */
h3    { font-size: 32px; margin: 0; }
```

```html-vivo
<div class="ruim"><h3>Linhas coladas demais neste título</h3></div>
<hr>
<div class="bom"><h3>Linhas com espaço para respirar</h3></div>
```

```css-oculto
h3 { max-width: 300px; }
```

> [!sim] Uma base que funciona
>
> `body { font-family: system-ui, sans-serif; line-height: 1.5; }` e, nos textos longos, `max-width: 65ch`.

A unidade `ch` é a largura do caractere `0` na fonte atual.
