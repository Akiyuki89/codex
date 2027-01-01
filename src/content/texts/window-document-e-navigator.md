> [!definicao]
>
> Além da página, o navegador entrega objetos sobre **ele mesmo**: a janela, o endereço, o idioma, o histórico. Esse conjunto é chamado de **BOM** (*Browser Object Model*).

> [!analogia] O carro e a paisagem
>
> A paisagem do lado de fora é a **página** (`document`). O carro é a **janela** (`window`). O GPS mostra **onde** você está (`location`), e o manual diz **que carro é esse** (`navigator`). O motorista usa todos, e só um deles é a paisagem.

```animacao
carro-e-paisagem-js
```

## Quem é quem

```html bom.html
<title>Sorveteria</title>
<script>
  console.log(window === globalThis, window.document === document)
  console.log(document.title)
  console.log(location.pathname, location.search || '(sem busca)')
  console.log(navigator.language, navigator.onLine)
  console.log(innerWidth, 'x', innerHeight)
</script>
```

O resultado:

```text saída
true true
Sorveteria
/bom.html (sem busca)
pt-BR true
800 x 600
```

Como `window` é o objeto global, o nome dela pode ser omitido: `innerWidth` é `window.innerWidth`.

| Objeto | Para quê |
| --- | --- |
| `window` | Tamanho da janela, rolagem, temporizadores, tudo que é global |
| `document` | O conteúdo da página |
| `location` | Ler e mudar o endereço |
| `history` | Voltar e avançar |
| `navigator` | Idioma, conexão, permissões, câmera, área de transferência |
| `screen` | Tamanho da tela inteira |

## Ir para outro lugar

```js
location.href = '/pedidos'      // vai, e dá para voltar
location.replace('/entrar')     // vai, e a página atual sai do histórico
location.reload()               // recarrega
```

Depois de entrar na conta, use `replace`: assim o botão Voltar não leva de novo à tela de senha.

## Pergunte pelo recurso, e não pela marca

```html recurso.html
<script>
  const temCopia = typeof navigator.clipboard?.writeText === 'function'

  if (temCopia) console.log('mostrar o botão Copiar')
  else console.log('mostrar o texto para copiar à mão')
</script>
```

O resultado:

```text saída
mostrar o botão Copiar
```

`navigator.userAgent` traz um texto enorme com o nome do navegador. Ele mente por tradição: quase todos dizem "Mozilla" e vários dizem "Safari". Código que decide por ele quebra na versão seguinte.

> [!atencao] Nomes que já têm dono
>
> No topo de um `<script>` comum, `var name = 'Léo'` mexe em `window.name`, que é da janela e só guarda texto. Use `const` e módulos, e nunca esbarrará em `name`, `status`, `top` ou `event`.
