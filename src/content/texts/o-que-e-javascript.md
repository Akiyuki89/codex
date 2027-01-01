> [!definicao]
>
> **JavaScript** é uma linguagem de programação: um jeito de escrever ordens que o computador obedece. É a única que os navegadores executam direto, sem instalar nada. Hoje ela também roda em servidores, celulares e até em televisões.

> [!analogia] A Sorveteria da Bia
>
> Pense em uma sorveteria. As paredes, o balcão e as prateleiras são o **HTML**: a estrutura. A pintura e o letreiro são o **CSS**: a aparência. E a Bia, que ouve o pedido, monta a casquinha e dá o troco, é o **JavaScript**. Sem ela, a loja fica linda e parada.

```animacao
loja-ganha-vida-js
```

## Os três trabalham juntos

| Peça | Responde a | Na sorveteria |
| --- | --- | --- |
| HTML | O que existe na página? | Balcão, cardápio, porta |
| CSS | Como isso aparece? | Cores, tamanhos, letreiro |
| JavaScript | O que acontece quando alguém age? | A Bia atendendo |

Veja os três em uma página só. O botão existe (HTML), é rosa (CSS) e conta casquinhas (JavaScript):

```html sorveteria.html
<style>
  button { background: pink; }
</style>

<button>Quero um sorvete</button>

<script>
  let vendidos = 0
  const botao = document.querySelector('button')

  botao.addEventListener('click', () => {
    vendidos = vendidos + 1
    console.log('Casquinhas vendidas:', vendidos)
  })
</script>
```

Depois de três cliques, o navegador mostra:

```text saída
Casquinhas vendidas: 1
Casquinhas vendidas: 2
Casquinhas vendidas: 3
```

Não se preocupe com cada palavra do código ainda. Repare só na ideia: **quando clicarem, some um e avise**.

## Quem lê o código

O computador não entende JavaScript sozinho. Um programa chamado **motor** lê o texto e o transforma em ordens para o processador.

| Motor | Mora em |
| --- | --- |
| V8 | Chrome, Edge, Node.js |
| SpiderMonkey | Firefox |
| JavaScriptCore | Safari |

## O motor e a loja em volta

O motor sabe fazer contas, juntar textos e seguir decisões. Ele não sabe o que é uma tela nem um arquivo. Quem oferece isso é o **ambiente** em volta.

| Ambiente | O que ele acrescenta | Para quê |
| --- | --- | --- |
| Navegador | A página, cliques, `document` | Sites e aplicativos web |
| Node.js, Deno e Bun | Arquivos, rede, processos | Servidores e ferramentas |
| React Native | Botões e telas do celular | Aplicativos |

Por isso o mesmo código pode funcionar em um lugar e falhar em outro. O Node.js não tem página:

```js onde.js
console.log('Conta:', 2 + 3)
console.log('Existe página aqui?', typeof document)
```

O resultado:

```text saída
Conta: 5
Existe página aqui? undefined
```

`undefined` é o jeito de o JavaScript dizer "isso não existe aqui".

> [!nao] Java não é JavaScript
>
> Os nomes parecem parentes, mas são linguagens diferentes, com regras diferentes. O nome foi uma jogada de divulgação em 1995, quando o Java estava na moda.

> [!atencao] Aprender a linguagem ou o ambiente?
>
> Os dois, nesta ordem. Variáveis, funções e listas são da **linguagem** e valem em todo lugar. Botões e arquivos são do **ambiente** e mudam conforme onde o programa roda.
