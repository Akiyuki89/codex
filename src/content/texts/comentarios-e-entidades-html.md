> [!definicao]
>
> **Comentário** é uma anotação no código que não aparece na página. **Entidade** é um código que representa um caractere, como `&lt;` para o sinal de menor.

## Comentários

```html-vivo
<h2>Cardápio</h2>
<!-- Os preços mudam toda segunda-feira -->
<p>Pão de queijo: R$ 6</p>
<!-- <p>Este parágrafo está desativado.</p> -->
```

Começam com `<!--` e terminam com `-->`. Podem ocupar várias linhas e servem para explicar uma parte do código ou desativá-la por um tempo.

> [!nao] Comentário não é esconderijo
>
> O texto vai para o navegador de todo visitante e aparece em “Exibir código-fonte”. Nunca deixe ali senhas, chaves nem recados internos.

Um comentário não pode conter outro. O primeiro `-->` encerra tudo.

## Entidades

O navegador lê `<` como o começo de uma tag. Para **mostrar** o sinal na tela, use a entidade.

```html-vivo
<p>A tag &lt;p&gt; cria um parágrafo.</p>
<p>Ana &amp; Bia &copy; 2026</p>
<p>O show começa às 20&nbsp;h.</p>
```

| Você escreve | Aparece | Quando precisa |
| --- | --- | --- |
| `&lt;` | < | Sempre que o sinal for texto |
| `&gt;` | > | Por simetria com o anterior |
| `&amp;` | & | Antes de algo que pareça uma entidade |
| `&quot;` | " | Dentro de um atributo com aspas duplas |
| `&nbsp;` | espaço | Para não separar duas palavras na quebra de linha |
| `&copy;` | © | Opcional: o símbolo pode ser digitado |

> [!sim] Digite os acentos normalmente
>
> Com `<meta charset="UTF-8">`, você escreve `ação`, `©` e até emojis direto no arquivo. Códigos como `&ccedil;` são herança de outra época.

> [!atencao] Não use nbsp para criar espaço
>
> Vários `&nbsp;` seguidos empurram o texto, mas quebram em telas pequenas. Espaçamento é trabalho do CSS, com `margin` e `padding`.

## Por que isso importa para a segurança

Se um site mostra um texto digitado por alguém **sem trocar** `<` por `&lt;`, essa pessoa pode enviar uma tag `<script>` e rodar código no navegador dos outros. Esse ataque se chama **XSS**. Ferramentas como React já fazem a troca por você.
