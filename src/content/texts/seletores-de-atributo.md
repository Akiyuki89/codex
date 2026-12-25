Um seletor entre **colchetes** olha para os atributos do HTML.

| Seletor | Pega quem… |
| --- | --- |
| `[href]` | Tem o atributo `href` |
| `[type="email"]` | Tem exatamente esse valor |
| `[href^="https"]` | Começa com `https` |
| `[href$=".pdf"]` | Termina com `.pdf` |
| `[href*="loja"]` | Contém `loja` em qualquer parte |
| `[class~="botao"]` | Tem a palavra inteira `botao` na lista |

```css-vivo
a[href$=".pdf"]::after  { content: " (PDF)"; color: crimson; }
a[href^="https"]::after { content: " ↗"; }
```

```html-vivo
<p><a href="contrato.pdf">Contrato</a></p>
<p><a href="https://exemplo.com">Site parceiro</a></p>
<p><a href="/contato">Contato</a></p>
```

> [!atencao] Não confunda ~= com *=
>
> `[class~="botao"]` pega `class="botao grande"`, mas **não** pega `class="botao-primario"`. Para partes de uma palavra, use `^=` ou `*=`.

Existe ainda `[lang|="pt"]`, que pega `pt` e tudo que começa com `pt-`, como `pt-BR`.

## Ignorar maiúsculas

Um `i` antes do colchete final faz a comparação ignorar maiúsculas e minúsculas: `[href$=".pdf" i]` também pega `.PDF`.

## Bons usos

- **Formulários:** `input[type="checkbox"]`, para tratar cada tipo de campo.
- **Estado:** `[aria-expanded="true"]`, para o estilo acompanhar a acessibilidade.
- **Tema:** `[data-tema="escuro"]`, para trocar as cores da página.
