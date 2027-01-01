> [!definicao]
>
> A tag **`<script>`** liga o JavaScript à página. Os atributos `defer`, `async` e `type="module"` dizem **quando** o código roda: no meio da montagem, quando der, ou com a página pronta.

> [!analogia] A obra da sorveteria
>
> Os pedreiros erguem a loja de cima para baixo. No meio da obra chega a Bia para atender. Se ela exigir atendimento **na hora**, a obra para, e ela ainda reclama: "cadê o balcão?". Ele não foi construído. Com `defer`, ela **espera na calçada** até a última parede.

```animacao
bia-chega-na-obra-js
```

## O erro mais comum

O navegador lê o HTML de cima para baixo. Aqui o script procura um botão que **ainda não existe**:

```html cedo.html
<script>
  const botao = document.querySelector('button')
  console.log('Achei o botão?', botao)
</script>

<button>Comprar</button>
```

O resultado:

```text saída
Achei o botão? null
```

`null` quer dizer "procurei e não encontrei". Se a próxima linha usasse o botão, daria erro.

## A solução: defer

Ponha o código em um arquivo e peça para ele esperar:

```js loja.js
const botao = document.querySelector('button')
console.log('Achei o botão?', botao.textContent)
```

```html certo.html
<head>
  <script src="loja.js" defer></script>
</head>

<button>Comprar</button>
```

O resultado:

```text saída
Achei o botão? Comprar
```

## Os quatro jeitos

| Escrita | Baixa | Roda | Mantém a ordem? |
| --- | --- | --- | --- |
| `<script src>` | Parando a montagem | Na hora | Sim |
| `<script src async>` | Em paralelo | Assim que chega | **Não** |
| `<script src defer>` | Em paralelo | Com a página montada | Sim |
| `<script type="module" src>` | Em paralelo | Com a página montada | Sim |

Veja a ordem na prática. Os dois primeiros da lista são os **últimos** a rodar:

```html ordem.html
<script src="b.js" defer></script>
<script type="module" src="a.js"></script>
<script>console.log('comum: no meio da montagem')</script>
<p>Fim da página</p>
<script>console.log('comum: chegou ao fim do HTML')</script>
```

O resultado:

```text saída
comum: no meio da montagem
comum: chegou ao fim do HTML
defer: página montada
módulo: página montada
```

## Qual usar

```ramos
O script precisa da página pronta?
Sim, e usa import -> type="module"
Sim, sem import -> defer
Não, é independente, como um contador de visitas -> async
```

> [!atencao] defer só vale com src
>
> Em `<script defer>` com o código escrito ali dentro, o `defer` é **ignorado**. Ou você usa um arquivo, ou escreve `<script type="module">`, que espera mesmo com o código na própria página.

> [!nao] E pôr o script no fim do body?
>
> É o truque antigo, e funciona: quando o navegador chega lá, tudo já existe. O `defer` é melhor porque o arquivo começa a **baixar antes**, enquanto a página é montada.
