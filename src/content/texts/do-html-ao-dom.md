> [!definicao]
>
> O **DOM** (Document Object Model) é a **árvore de elementos** que o navegador monta na memória depois de ler o seu HTML.

O arquivo é só texto. Quem recebe cores, cliques e mudanças é a árvore.

```animacao
do-html-ao-dom
```

## Do código à árvore

```html
<body>
  <h1>Padaria</h1>
  <ul>
    <li>Pão</li>
    <li>Bolo</li>
  </ul>
</body>
```

Aqui, `body` é o **pai** de `h1` e `ul`. Os dois são **irmãos**, e cada `li` é **filho** de `ul`. O CSS e o JavaScript usam essas mesmas palavras.

```ramos
ul
li: Pão
li: Bolo
```

## O navegador conserta os seus erros

HTML inválido não mostra mensagem de erro. O navegador tenta adivinhar o que você quis dizer.

```html-vivo
<p>Primeiro parágrafo, que ninguém fechou
<p>Segundo parágrafo
<ul><li>Um item sem fechar
```

A página até funciona, porque o padrão define como corrigir esses casos. O problema aparece quando a correção **muda a estrutura**, e o seu CSS para de encontrar o elemento.

> [!sim] Como descobrir
>
> Abra as ferramentas do navegador com F12. A aba **Elementos** mostra o DOM, já corrigido. “Exibir código-fonte” mostra o arquivo original. Compare os dois.

## Por que isso importa

- **JavaScript:** muda o DOM, e a tela acompanha. O arquivo no servidor continua igual.
- **CSS:** seletores como `ul li` percorrem essa árvore.
- **Leitores de tela:** usam uma versão da árvore com o papel e o nome de cada elemento.
