> [!definicao]
>
> Um **vazamento de memória** é um objeto que **não serve mais**, e que o coletor não pode apagar porque **alguém ainda aponta** para ele.

> [!analogia] A torneira pingando
>
> Uma gota não é nada. Mas ninguém fecha, e o balde embaixo **só enche**. Uma hora transborda, e a culpa parece ser da última gota. O conserto é a torneira, e não um balde maior.

```animacao
torneira-pingando-js
```

## Os cinco de sempre

| Vazamento | Conserto |
| --- | --- |
| `setInterval` que ninguém para | `clearInterval` ao sair da tela |
| Ouvinte em `window` ou `document` | `signal` com `AbortController` |
| Cache sem limite | Tamanho máximo, ou `WeakMap` |
| Elemento removido da página e guardado | Não guarde, ou ponha `null` |
| Variável global criada sem querer | Modo estrito, módulos, lint |

## Ver vazar

```js vaza.js
const ouvintes = new Set()                    // vive para sempre
const aoMudar = (f) => { ouvintes.add(f); return () => ouvintes.delete(f) }

function abrirTela() {
  const dados = new Array(100_000).fill('x')  // pesado
  return aoMudar(() => dados.length)          // a função segura os dados
}

const mb = () => { globalThis.gc(); return process.memoryUsage().heapUsed / 1024 / 1024 }

const inicio = mb()
for (let i = 0; i < 50; i++) abrirTela()
console.log('50 telas sem fechar: subiu mais de 30 MB?', mb() - inicio > 30)

ouvintes.clear()
for (let i = 0; i < 50; i++) abrirTela()()    // abre e já fecha
console.log('50 telas fechadas: subiu mais de 1 MB?', mb() - inicio > 1)
```

O resultado:

```text saída
50 telas sem fechar: subiu mais de 30 MB? true
50 telas fechadas: subiu mais de 1 MB? false
```

O ouvinte é minúsculo. Mas ele é uma **closure**, e carrega tudo o que usa.

## O elemento fantasma

```js
const guardados = []

function removerCartao(cartao) {
  cartao.remove()            // saiu da tela…
  guardados.push(cartao)     // … e continua na memória, com tudo dentro
}
```

Uma referência a **um** botão segura a árvore inteira em que ele estava. No painel Memory, procure por *Detached*.

## Como investigar

- Abra e feche a tela suspeita **dez vezes**.
- Clique na lixeira do painel Memory, para forçar a limpeza.
- Compare duas fotos. O que aumentou **em múltiplos de dez** é o culpado.

Em um servidor, acompanhe `process.memoryUsage().heapUsed` por dias. Um serrote que volta ao mesmo lugar é saudável; um serrote que **sobe** é vazamento.

> [!atencao] Reiniciar todo dia
>
> Reiniciar o servidor às 4h esconde o vazamento até o dia em que o movimento dobra e ele não aguenta até a hora marcada. Use como remendo, com uma tarefa aberta para achar a torneira.
