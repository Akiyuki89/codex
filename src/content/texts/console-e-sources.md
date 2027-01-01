> [!definicao]
>
> O **Console** executa JavaScript **dentro da página aberta**, com tudo o que ela tem. O **Sources** mostra os arquivos que ela carregou e é onde se para o código para olhar.

> [!analogia] O rádio e o mapa
>
> O **Console** é o rádio: você fala com a equipe em campo, pergunta e dá ordens. O **Sources** é o mapa na parede, com alfinetes dizendo "**pare aqui e me avise**".

```animacao
radio-e-mapa-js
```

## Atalhos do Console

| Digite | Recebe |
| --- | --- |
| `$('h1')` | O mesmo que `document.querySelector` |
| `$$('a')` | Todos, já como uma lista |
| `$0` | O elemento selecionado em Elements |
| `$_` | O último resultado |
| `copy(objeto)` | Copia para a área de transferência |
| `table(lista)` | Uma tabela |
| `getEventListeners($0)` | Quem ouve este elemento |
| `await fetch('/api').then(r => r.json())` | `await` funciona direto |

Eles existem só no Console, e não no seu código. O **olho** (*Live expression*) deixa uma expressão sempre visível, atualizada: `document.activeElement` é ótima para problemas de foco.

## No Sources

| Área | Para quê |
| --- | --- |
| Arquivos | Ctrl + P abre qualquer um pelo nome |
| *Scope* | Variáveis locais, do fechamento e globais |
| *Watch* | Expressões que você quer acompanhar |
| *Call Stack* | Quem chamou; clique para voltar no tempo |
| *Breakpoints* | Ligar e desligar sem apagar |

O botão **`{ }`** reformata um arquivo compactado em uma linha só.

## Duas coisas pouco conhecidas

- **Snippets**: pequenos scripts guardados no navegador, prontos para rodar em qualquer página.
- **Local overrides**: troca um arquivo do site por uma cópia sua, e a troca sobrevive a F5. Serve para testar um conserto direto em produção, **só no seu navegador**.

## Um exemplo de conversa

```js conversa.js
// o que você digitaria no Console de uma página de preços
const precos = ['R$ 8,00', 'R$ 12,50']        // $$('.preco').map(e => e.textContent)
const soma = precos
  .map((t) => Number(t.replace(/[^\d,]/g, '').replace(',', '.')))
  .reduce((a, b) => a + b, 0)
console.log(soma)
```

O resultado:

```text saída
20.5
```

> [!atencao] "Cole isto no console e ganhe um prêmio"
>
> É um golpe. O código colado roda **como se fosse você**: lê a sua conta e faz pedidos em seu nome. Por isso alguns navegadores exigem que você digite uma frase antes de permitir colar. Só cole o que você entende.
