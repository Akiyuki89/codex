> [!definicao]
>
> Muitos eventos têm uma **ação padrão**: clicar em um link abre a página, enviar um formulário recarrega tudo. **`preventDefault()`** cancela essa ação. **`stopPropagation()`** é outra coisa: interrompe a **viagem** do evento pela árvore.

> [!analogia] O elevador e o recado
>
> `preventDefault` é dizer ao elevador: "recebi o chamado, **não precisa vir**". `stopPropagation` é segurar um recado que ia passar de andar em andar: "**daqui não sobe**". Cancelar o elevador não segura o recado, e segurar o recado não cancela o elevador.

```animacao
elevador-e-recado-js
```

## preventDefault

```html formulario.html
<form>
  <input name="sabor" value="uva">
  <button>Enviar</button>
</form>
<script>
  document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault()
    console.log('enviando sem recarregar:', e.target.sabor.value)
  })
</script>
```

```text saída
enviando sem recarregar: uva
endereço mudou? false
```

Sem essa linha, o navegador recarregaria a página e iria para `?sabor=uva`. É a resposta para "meu formulário pisca e some".

## stopPropagation

```html parar.html
<div id="cartao"><button>x</button></div>
<script>
  cartao.addEventListener('click', () => console.log('cartão ouviu'))
  const b = document.querySelector('button')

  b.addEventListener('click', (e) => e.stopPropagation())
  b.addEventListener('click', () => console.log('segundo ouvinte do botão'))
  b.click()
</script>
```

O resultado:

```text saída
segundo ouvinte do botão
```

O cartão não ouviu. O outro ouvinte do **mesmo** botão, sim. Para calar até esse, existe `stopImmediatePropagation()`.

| | Cancela a ação do navegador | Cala os pais | Cala os irmãos |
| --- | --- | --- | --- |
| `preventDefault` | Sim | Não | Não |
| `stopPropagation` | Não | Sim | Não |
| `stopImmediatePropagation` | Não | Sim | Sim |

## Deixe um recado em vez de calar

```html recado.html
<div id="cartao"><button>x</button></div>
<script>
  document.querySelector('button').addEventListener('click', (e) => {
    e.preventDefault()
    console.log('excluindo')
  })
  cartao.addEventListener('click', (e) => {
    if (e.defaultPrevented) return
    console.log('abrindo detalhes')
  })
  document.querySelector('button').click()
</script>
```

O resultado:

```text saída
excluindo
```

`defaultPrevented` diz "alguém já cuidou disso". O evento continua subindo, e quem precisa dele, como um menu que fecha ao clicar fora ou a medição de cliques, continua funcionando.

> [!atencao] Não mate o que as pessoas usam
>
> Cancelar o botão direito, o colar em campos de senha ou o zoom irrita e exclui quem depende disso. Só cancele uma ação se você oferece **outra melhor** no lugar.
