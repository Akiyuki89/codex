> [!definicao]
>
> **Evento** é um aviso de que algo aconteceu: um clique, uma tecla, o fim de um carregamento. Com **`addEventListener`** você deixa uma função de plantão, e o navegador a chama na hora.

> [!analogia] A campainha
>
> Você não fica na porta olhando se alguém chegou. Instala uma **campainha** e vai cuidar da vida. Quando toca, você atende. E o olho mágico mostra **quem** é: é o objeto do evento.

```animacao
campainha-da-loja-js
```

## Ligar

```html clique.html
<button id="comprar">Comprar <b>agora</b></button>
<script>
  const botao = document.querySelector('#comprar')

  botao.addEventListener('click', (evento) => {
    console.log('tipo:', evento.type)
    console.log('onde clicou:', evento.target.tagName)
    console.log('onde liguei:', evento.currentTarget.tagName)
  })
</script>
```

Clicando na palavra em negrito:

```text saída
tipo: click
onde clicou: B
onde liguei: BUTTON
```

O clique foi no `<b>`, que está **dentro** do botão. `target` é o ponto exato; `currentTarget` é o elemento em que você pôs a campainha. Quase sempre você quer o segundo.

## O erro dos parênteses

```html parenteses.html
<button>Comprar</button>
<script>
  const botao = document.querySelector('button')
  function comprar() {
    console.log('comprou')
  }

  botao.addEventListener('click', comprar())
  console.log('ninguém clicou ainda')
</script>
```

O resultado:

```text saída
comprou
ninguém clicou ainda
```

`comprar()` **executa já** e entrega o resultado, que é nada. `comprar` entrega a função. Para passar um argumento, embrulhe: `() => comprar('uva')`.

## Três formas de ligar

| Forma | Vários ouvintes? | Recomendado |
| --- | --- | --- |
| `addEventListener('click', f)` | Sim | Sim |
| `botao.onclick = f` | Não: o segundo **apaga** o primeiro | Só em testes rápidos |
| `<button onclick="f()">` | Não | Não: mistura HTML e código, e a política de segurança bloqueia |

## O que vem no evento

| Propriedade | Diz |
| --- | --- |
| `type` | O nome do evento |
| `target` | O elemento de origem |
| `currentTarget` | O elemento com o ouvinte |
| `key`, `clientX`, `deltaY`… | Detalhes de cada tipo |
| `isTrusted` | Se foi uma pessoa, e não um `dispatchEvent` |

> [!atencao] currentTarget some depois
>
> Depois de um `await`, `evento.currentTarget` já é `null`. Guarde antes: `const botao = evento.currentTarget`. E, se a função é uma seta, `this` **não** é o botão.
