> [!definicao]
>
> **Foco** é o elemento que recebe o teclado agora. Muita gente navega só com a tecla **Tab**: quem não pode usar o mouse, quem não enxerga e quem tem pressa. Um componente **acessível** funciona para todos eles.

> [!analogia] A loja com rampa
>
> Uma porta bonita no alto de uma escada exclui a cadeira de rodas, o carrinho de bebê e a entrega com carga. A **rampa** serve a todos e não atrapalha ninguém. Construir com rampa desde o começo custa pouco. Quebrar a escada depois custa caro.

```animacao
loja-com-rampa-js
```

## A div clicável

```html div.html
<div id="falso" onclick="console.log('falso')">Comprar</div>
<button id="real" onclick="console.log('real')">Comprar</button>
```

Apertando Tab, Enter e Espaço:

```text saída
Tab parou em: real
real
real
```

O Tab **pulou** a `<div>`. Para quem usa teclado, aquele botão não existe. O `<button>` já traz foco, Enter, Espaço e o anúncio "botão" no leitor de tela.

## Contar o que mudou

Um menu que abre precisa dizer que está aberto:

```html menu.html
<button id="b" aria-expanded="false" aria-controls="m">Menu</button>
<ul id="m" hidden><li><a href="#x">Perfil</a></li></ul>
<script>
  function abrir(sim) {
    m.hidden = !sim
    b.setAttribute('aria-expanded', String(sim))
    if (sim) m.querySelector('a').focus()
    else b.focus()
  }
  b.addEventListener('click', () => abrir(m.hidden))
  m.addEventListener('keydown', (e) => e.key === 'Escape' && abrir(false))
</script>
```

```text saída
abriu:  aberto=true foco=A
fechou: aberto=false foco=BUTTON
```

Ao abrir, o foco entra no menu. Ao fechar com Esc, **volta para o botão**. Sem isso, a pessoa fica perdida no começo da página.

## Avisar sem tirar do lugar

```html
<p role="status" id="aviso"></p>
```

Quando você escreve em `aviso.textContent`, o leitor de tela **fala** a mensagem sem mover o foco. Serve para "Item adicionado" ou "3 resultados". O elemento precisa estar na página **antes**, vazio.

## tabindex

| Valor | Efeito |
| --- | --- |
| `tabindex="0"` | Entra na ordem do Tab |
| `tabindex="-1"` | Só recebe foco por código |
| `tabindex="5"` | Não use: bagunça a ordem da página inteira |

## Teste em um minuto

1. Largue o mouse e use a página só com Tab, Enter, Espaço, Esc e setas.
2. Você sempre **vê** onde está o foco?
3. Dá para entrar e **sair** de tudo?

> [!atencao] Não apague o contorno do foco
>
> `outline: none` deixa a página bonita no print e inutilizável no teclado. Se o contorno incomoda, mude o desenho com `:focus-visible`, que só aparece para quem está usando o teclado.
