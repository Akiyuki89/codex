> [!definicao]
>
> Uma função [recursiva](/conceitos/o-que-e-recursao) chama a si mesma. Ela sempre tem duas partes. O **caso base** responde direto, sem chamar ninguém. O **caso recursivo** resolve um pedacinho e chama a si mesma com um problema **menor**.

> [!analogia] Quantas pessoas na fila?
>
> Você está no fim de uma fila comprida e quer saber quantos há na frente. Pergunta ao vizinho: "quantos há na sua frente?". Ele faz **a mesma pergunta** ao próximo. Isso vai até o primeiro, que não tem ninguém para perguntar e responde: "**zero**". A resposta volta, e cada um soma um. O primeiro da fila é o caso base.

```animacao
quantos-na-fila-js
```

## As duas partes em código

```js contar.js
function quantosNaFrente(posicao) {
  if (posicao === 0) {
    console.log('posição 0: ninguém, respondo 0')
    return 0
  }
  console.log(`posição ${posicao}: pergunto à ${posicao - 1}`)
  const daFrente = quantosNaFrente(posicao - 1)
  console.log(`posição ${posicao}: recebi ${daFrente}, respondo ${daFrente + 1}`)
  return daFrente + 1
}

console.log(quantosNaFrente(3))
```

O resultado:

```text saída
posição 3: pergunto à 2
posição 2: pergunto à 1
posição 1: pergunto à 0
posição 0: ninguém, respondo 0
posição 1: recebi 0, respondo 1
posição 2: recebi 1, respondo 2
posição 3: recebi 2, respondo 3
3
```

As perguntas **descem** até o zero, e as respostas **sobem**. Nada é somado antes de o caso base responder.

## Uma receita para escrever

**Três perguntas**

```fluxo
Qual é a menor entrada? | lista vazia, número zero, pasta sem nada
Como fico mais perto dela? | tirando um item, dividindo ao meio
Se o resto já estivesse pronto, o que falta fazer? | somar um, juntar, comparar
```

A terceira é o salto: **confie** que a chamada menor funciona e escreva só o seu pedaço.

```js lista.js
function somar(precos) {
  if (precos.length === 0) return 0
  const [primeiro, ...resto] = precos
  return primeiro + somar(resto)
}

console.log(somar([8, 9, 10]), somar([]))
```

O resultado:

```text saída
27 0
```

## Onde a recursão é natural

Somar uma lista se faz com um laço. A recursão brilha quando os dados **contêm pedaços iguais a eles mesmos**: pastas dentro de pastas, comentários com respostas, menus com submenus.

```js comentarios.js
const comentario = {
  autor: 'Léo', texto: 'Melhor sorvete!', respostas: [
    { autor: 'Ana', texto: 'O de uva?', respostas: [
      { autor: 'Léo', texto: 'Sim!', respostas: [] },
    ] },
    { autor: 'Rui', texto: 'Prefiro coco', respostas: [] },
  ],
}

function mostrar({ autor, texto, respostas }, nivel = 0) {
  console.log('  '.repeat(nivel) + `${autor}: ${texto}`)
  for (const r of respostas) mostrar(r, nivel + 1)
}

const contar = (c) => 1 + c.respostas.reduce((total, r) => total + contar(r), 0)

mostrar(comentario)
console.log('total:', contar(comentario))
```

O resultado:

```text saída
Léo: Melhor sorvete!
  Ana: O de uva?
    Léo: Sim!
  Rui: Prefiro coco
total: 4
```

Onde está o caso base? Escondido: um comentário **sem respostas** não entra no `for`, e a função termina sem se chamar.

| Problema | Caso base | Passo |
| --- | --- | --- |
| Somar uma lista | Lista vazia dá 0 | Primeiro + o resto |
| Fatorial | `1! = 1` | `n × (n − 1)!` |
| Tamanho de uma pasta | Um arquivo | Soma dos itens de dentro |
| Busca binária | Trecho vazio | Metade certa |

> [!atencao] Passo que não encolhe
>
> `somar(precos)` no lugar de `somar(resto)` nunca termina. Também escapa quem testa `n === 0` e recebe `2.5` ou `-1`: o zero **passa batido**. Use `n <= 0`, e confira a entrada.
