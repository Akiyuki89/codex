> [!definicao]
>
> **`textContent`** põe um texto na tela, letra por letra. **`innerHTML`** lê o texto **como HTML** e cria os elementos que ele descreve. Se o texto veio de outra pessoa, ela passa a **escrever a sua página**. Essa falha se chama **XSS**.

> [!analogia] O recado lido em voz alta
>
> Alguém deixa um bilhete no balcão: "feche a loja". Quem **lê em voz alta** só repete as palavras (`textContent`). Quem **obedece** ao que está escrito fecha a loja (`innerHTML`). Com um bilhete seu, tanto faz. Com o bilhete de um estranho, obedecer é um perigo.

```animacao
bilhete-no-balcao-js
```

## A diferença

```html diferenca.html
<p id="a"></p>
<p id="b"></p>
<script>
  const recado = 'sorvete <b>de uva</b>'

  a.textContent = recado
  b.innerHTML = recado

  console.log('textContent criou', a.children.length, 'elementos')
  console.log('innerHTML criou  ', b.children.length, 'elemento')
  console.log(a.innerHTML)
</script>
```

O resultado:

```text saída
textContent criou 0 elementos
innerHTML criou   1 elemento
sorvete &lt;b&gt;de uva&lt;/b&gt;
```

Na primeira, o visitante vê os sinais `<b>`. Na segunda, vê a palavra em negrito. A última linha mostra como o navegador guardou o sinal de forma inofensiva: `&lt;`.

## Onde está o perigo

Um `<b>` é inocente. Mas HTML também descreve elementos que **executam código**. Se a sua página mostra comentários com `innerHTML`, um visitante mal-intencionado escreve um comentário que roda no navegador de **todos os outros**, com acesso à sessão deles.

| De onde vem o texto | Pode usar `innerHTML`? |
| --- | --- |
| Escrito por você, no código | Sim |
| Formulário, endereço da página, banco de dados | **Não** |
| Resposta de uma API que guarda textos de usuários | **Não** |

## Como fazer do jeito seguro

Monte com elementos e `textContent`:

```html seguro.html
<ul id="comentarios"></ul>
<script>
  function mostrar({ autor, texto }) {
    const li = document.createElement('li')
    const nome = document.createElement('strong')
    nome.textContent = autor
    li.append(nome, ': ', texto)
    comentarios.append(li)
  }

  mostrar({ autor: 'Léo', texto: 'adorei <3 o de uva' })
  console.log(comentarios.innerHTML)
</script>
```

O resultado:

```text saída
<li><strong>Léo</strong>: adorei &lt;3 o de uva</li>
```

O coração `<3` apareceu direito, e nenhum texto consegue virar código, porque `append` com texto **não interpreta** nada.

## E se eu precisar aceitar HTML?

Um editor com negrito e listas produz HTML de verdade. Aí é preciso **limpar**: uma lista do que pode ficar, e o resto sai. Não escreva essa limpeza à mão. Use uma biblioteca mantida para isso, como a **DOMPurify**. Os navegadores estão ganhando uma versão própria, `elemento.setHTML()`; confira a compatibilidade antes.

> [!nao] E o innerText?
>
> Parece com `textContent`, mas considera o CSS: ignora o que está escondido e obriga o navegador a calcular a tela. Para ler ou escrever texto, `textContent`.

> [!atencao] innerHTML += apaga o que estava vivo
>
> `lista.innerHTML += '<li>x</li>'` joga fora **todos** os filhos e cria outros iguais. Somem os ouvintes de clique, o texto digitado nos campos e a posição do cursor. Use `append`.
