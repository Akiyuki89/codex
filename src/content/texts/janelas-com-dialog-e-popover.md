> [!definicao]
>
> **`<dialog>`** é a janela que aparece por cima e pede uma resposta. **`popover`** é um atributo que transforma qualquer elemento em algo flutuante e leve: menu, dica, aviso. Os dois já vêm prontos no navegador.

> [!analogia] O balcão e o cartaz
>
> Ao pagar, o atendente **para tudo** e pergunta: "crédito ou débito?". Você precisa responder antes de seguir: é o `dialog`. Já o cartaz "prove o sabor novo" aparece quando você chega perto e some se você olhar para outro lado: é o `popover`.

```animacao
pergunta-ou-cartaz-js
```

## Uma confirmação

```html confirmar.html
<button id="abrir">Cancelar pedido</button>

<dialog id="janela">
  <form method="dialog">
    <p>Cancelar mesmo?</p>
    <button value="nao">Voltar</button>
    <button value="sim">Cancelar</button>
  </form>
</dialog>

<script>
  abrir.addEventListener('click', () => janela.showModal())
  janela.addEventListener('close', () => {
    console.log('resposta:', janela.returnValue || '(fechou sem responder)')
    console.log('foco em:', document.activeElement.id)
  })
</script>
```

Abrindo e escolhendo **Cancelar**:

```text saída
resposta: sim
foco em: abrir
```

O `method="dialog"` fecha a janela e guarda o `value` do botão em `returnValue`. E o foco **voltou sozinho** para o botão que abriu.

## O que você ganha de graça

| | `<div>` caseira | `<dialog>` com `showModal` |
| --- | --- | --- |
| Fica por cima de tudo | Briga de `z-index` | Sim |
| Esc fecha | Escrever | Sim |
| Tab não escapa para trás | Escrever, e é difícil | Sim |
| Leitor de tela entende | Vários atributos | Sim |
| Fundo escuro | Outra `<div>` | `dialog::backdrop` no CSS |

## Fechar clicando fora

```html
<dialog closedby="any">…</dialog>
```

O atributo `closedby="any"` é recente. Onde ele não existir, o Esc e o botão continuam funcionando.

## popover: sem JavaScript

```html menu.html
<button popovertarget="menu">Menu</button>
<ul id="menu" popover>
  <li>Perfil</li>
  <li>Sair</li>
</ul>
<script>
  menu.addEventListener('toggle', (e) => console.log(e.oldState, '→', e.newState))
</script>
```

Clicando no botão e depois em um canto vazio:

```text saída
closed → open
open → closed
```

O clique fora fechou o menu sem uma linha de código para isso.

> [!atencao] show não é showModal
>
> `janela.show()` abre **sem** bloquear o resto, sem fundo e sem prender o foco. E escrever `<dialog open>` no HTML faz o mesmo. Para uma pergunta que precisa de resposta, é sempre `showModal()`.
