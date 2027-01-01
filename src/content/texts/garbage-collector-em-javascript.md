> [!definicao]
>
> O **coletor de lixo** libera a memória dos objetos que **ninguém mais alcança**. Ele parte das **raízes** (variáveis globais, funções em andamento), segue todas as referências e apaga o que ficou de fora.

> [!analogia] Os balões amarrados
>
> Cada balão está preso por um barbante a alguém que está **segurando**. Enquanto houver um caminho de barbantes até uma mão, ele fica. Cortou o último? Voa embora. Dois balões amarrados **um no outro**, sem mão nenhuma, vão embora juntos.

```animacao
baloes-amarrados-js
```

## Alcançável ou não

```js alcance.js
const avisos = []
const vigia = new FinalizationRegistry((nome) => avisos.push(nome))

let ana = { nome: 'Ana' }
let leo = { nome: 'Léo', amiga: ana }
vigia.register(ana, 'Ana')
vigia.register(leo, 'Léo')

const coletar = async () => { globalThis.gc(); await new Promise((ok) => setTimeout(ok, 10)) }

ana = null
await coletar()
console.log('soltei a Ana, e o Léo a segura:', avisos)

leo = null
await coletar()
console.log('soltei o Léo:', avisos.sort())
```

```text saída
soltei a Ana, e o Léo a segura: []
soltei o Léo: [ 'Ana', 'Léo' ]
```

## Duas salas

A maioria dos objetos vive **muito pouco**. Por isso a memória é dividida:

| Sala | Quem está lá | Limpeza |
| --- | --- | --- |
| Nova | Acabou de nascer | Frequente e muito rápida |
| Velha | Sobreviveu a duas limpezas | Mais rara, feita em partes e em paralelo |

Ver acontecer:

```js muitos.js
for (let i = 0; i < 3_000_000; i++) ({ i, texto: 'x' })
```

```text node --trace-gc
várias limpezas do tipo Scavenge
```

*Scavenge* é a limpeza da sala nova. Nenhum daqueles três milhões chegou à velha.

## O que fazer com isso

- Variáveis locais: **nada**. Saiu da função, acabou.
- Listas e mapas que crescem para sempre: dê um limite.
- Objetos grandes que não servem mais, em algo que dura: solte (`cache = null`, `mapa.delete(id)`).
- Ouvintes e relógios: cancele.

> [!nao] Posso forçar a limpeza?
>
> Não no navegador, e não deve no servidor. O motor escolhe melhor a hora, de preferência quando ninguém está usando a tela.

> [!atencao] As pausas
>
> Parte da limpeza para o seu código por alguns milésimos. Em um jogo a 60 quadros por segundo, criar milhares de objetos **por quadro** aparece como engasgo. Ali, reaproveite objetos em vez de criar.
