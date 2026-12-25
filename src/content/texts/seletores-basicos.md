O **seletor** é a parte da regra que diz **quem** recebe o estilo.

| Seletor | Exemplo | Pega |
| --- | --- | --- |
| Elemento | `p` | Todos os parágrafos |
| Classe | `.aviso` | Tudo que tem `class="aviso"` |
| Id | `#topo` | O elemento com `id="topo"` |
| Universal | `*` | Todos os elementos |

```css-vivo
p       { color: #475569; }
.aviso  { background: #fff3c4; padding: 8px; }
#total  { color: #0f766e; font-size: 1.5rem; }
```

```html-vivo
<p>Parágrafo comum.</p>
<p class="aviso">Parágrafo com a classe aviso.</p>
<p id="total">R$ 120,00</p>
```

## Juntar seletores

```css
h1, h2, h3    { line-height: 1.2; }   /* vírgula: qualquer um deles */
p.aviso       { color: brown; }       /* p E que tenha a classe */
.botao.grande { padding: 16px; }      /* as duas classes ao mesmo tempo */
```

> [!atencao] Um espaço muda tudo
>
> `.botao.grande` é um elemento com as duas classes. `.botao .grande` é um elemento `grande` **dentro** de um `botao`. Veja [Combinadores](/conceitos/combinadores).

## Classe ou id?

> [!sim] Use classes para estilizar
>
> - Vários elementos podem ter a mesma classe
> - Um elemento pode ter várias classes: `class="botao grande"`
> - São fáceis de sobrescrever

> [!nao] Evite id no CSS
>
> - Só pode existir um por página
> - O peso dele é tão alto que nenhuma quantidade de classes o vence

O id continua útil no HTML: links para uma parte da página, `label` e JavaScript.
