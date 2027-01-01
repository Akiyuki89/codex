> [!definicao]
>
> O terceiro argumento de `addEventListener` é um objeto de **opções**. Com ele você decide se o ouvinte funciona **uma vez**, se pode ser **desligado em grupo** e se promete **não atrapalhar** a rolagem.

> [!analogia] O disjuntor
>
> Cada lâmpada tem o seu interruptor. Para sair de férias, você não desliga vinte, uma por uma: baixa **o disjuntor**, e tudo apaga. O `signal` é o fio que liga todas as lâmpadas ao mesmo disjuntor.

```animacao
disjuntor-da-casa-js
```

## Por que o remove "não funciona"

```html remover.html
<button>ok</button>
<script>
  const b = document.querySelector('button')

  b.addEventListener('click', () => console.log('ainda estou aqui'))
  b.removeEventListener('click', () => console.log('ainda estou aqui'))

  const f = () => console.log('eu saí')
  b.addEventListener('click', f)
  b.removeEventListener('click', f)

  b.click()
</script>
```

O resultado:

```text saída
ainda estou aqui
```

As duas setas são iguais no texto, e são **duas funções diferentes**. Para remover, guarde a função em uma variável.

## signal: o disjuntor

```html sinal.html
<button>ok</button>
<input>
<script>
  const controle = new AbortController()
  const { signal } = controle

  const b = document.querySelector('button')
  const i = document.querySelector('input')
  b.addEventListener('click', () => console.log('clique'), { signal })
  i.addEventListener('focus', () => console.log('foco'), { signal })

  b.click()
  i.focus()
  controle.abort()
  b.click()
  i.blur()
  i.focus()
  console.log('silêncio')
</script>
```

O resultado:

```text saída
clique
foco
silêncio
```

Nem foi preciso dar nome às funções. Uma tela que abre cria um controle; quando fecha, chama `abort()` **uma vez**.

## once

```html uma.html
<button>ok</button>
<script>
  const b = document.querySelector('button')
  b.addEventListener('click', () => console.log('só na primeira'), { once: true })
  b.click()
  b.click()
</script>
```

O resultado:

```text saída
só na primeira
```

## passive

Ao ouvir a roda do mouse ou o toque, o navegador precisa **esperar** a sua função terminar, porque ela pode chamar `preventDefault()` e cancelar a rolagem. Com `{ passive: true }` você promete que não vai cancelar, e a página rola sem esperar.

Os navegadores já fazem isso sozinhos para `touchstart`, `touchmove` e `wheel` ligados na janela inteira. Em um elemento menor, escreva você.

| Opção | Efeito |
| --- | --- |
| `once: true` | Roda uma vez e se remove |
| `signal` | Desliga quando o controle aborta |
| `passive: true` | Promete não chamar `preventDefault` |
| `capture: true` | Ouve na descida, antes dos outros |

> [!atencao] Ouvinte esquecido na janela
>
> Um botão removido da página leva os seus ouvintes junto. Mas ouvintes em `window` e `document` **ficam**, mesmo que a tela que os criou tenha fechado. Cada abertura soma mais um. Para esses, use sempre `signal`.
