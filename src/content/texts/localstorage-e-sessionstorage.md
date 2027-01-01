> [!definicao]
>
> São duas gavetas do navegador, separadas por site. **`localStorage`** guarda até alguém apagar. **`sessionStorage`** guarda enquanto **aquela aba** estiver aberta.

> [!analogia] A geladeira e a lousa
>
> `localStorage` é o bilhete na **geladeira**: fica lá amanhã. `sessionStorage` é a **lousa da reunião**: acabou a reunião, apaga. Nos dois, qualquer um que entre na cozinha lê o que está escrito.

```animacao
geladeira-e-lousa-js
```

## Guardar e ler

```html guardar.html
<script>
  localStorage.setItem('tema', 'escuro')
  console.log(localStorage.getItem('tema'))
  console.log(localStorage.getItem('idioma'))

  localStorage.setItem('bolas', 2)
  console.log(typeof localStorage.getItem('bolas'))

  localStorage.setItem('pedido', { sabor: 'uva' })
  console.log(localStorage.getItem('pedido'))
</script>
```

O resultado:

```text saída
escuro
null
string
[object Object]
```

O número virou texto, e o objeto se perdeu. Para objetos, **JSON**.

## Leitura que não quebra

```html seguro.html
<script>
  function ler(chave, padrao) {
    try {
      return JSON.parse(localStorage.getItem(chave)) ?? padrao
    } catch {
      return padrao
    }
  }
  function guardar(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor))
      return true
    } catch {
      return false
    }
  }

  guardar('pedido', { sabor: 'uva', bolas: 2 })
  console.log(ler('pedido').sabor)

  localStorage.setItem('estragado', '{sabor:')
  console.log(ler('estragado', 'padrão'), ler('nunca-vi', 'padrão'))
  console.log('coube 6 milhões de letras?', guardar('grande', 'x'.repeat(6_000_000)))
</script>
```

O resultado:

```text saída
uva
padrão padrão
coube 6 milhões de letras? false
```

O espaço é de cerca de **5 MB** por site. Cheio, `setItem` lança um erro. Em algumas configurações de privacidade, até ler lança.

| | `localStorage` | `sessionStorage` |
| --- | --- | --- |
| Dura | Até apagar | Até fechar a aba |
| Outra aba do mesmo site | Vê | Não vê |
| Use para | Tema, idioma, rascunho | Passo atual de um cadastro |

## Quando escolher outro

| Precisa | Use |
| --- | --- |
| Muitos dados, arquivos, buscas | IndexedDB |
| O servidor ler em cada pedido | Cookie |
| Dados iguais no celular e no computador | O servidor |

> [!atencao] Nada de token ou senha
>
> Qualquer código que rode na página lê o `localStorage`, inclusive o de uma biblioteca comprometida. Para manter alguém conectado, use um cookie `HttpOnly`, que o JavaScript **não alcança**. E ele trava a página enquanto lê: não o chame a cada letra digitada.
