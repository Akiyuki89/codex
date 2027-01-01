> [!definicao]
>
> Para achar uma propriedade rápido, o V8 dá a cada objeto uma **forma oculta** (*hidden class*): uma ficha dizendo **em que posição** fica cada propriedade. E guarda, em cada ponto do código, a última forma vista: é o **cache em linha**.

> [!analogia] Armários iguais
>
> Num vestiário com armários **idênticos**, você aprende uma vez: "a toalha fica na segunda prateleira", e passa a abrir de olhos fechados. Se cada armário tem as prateleiras em **outra ordem**, é preciso ler a etiqueta toda vez.

```animacao
armarios-iguais-js
```

## Mesma forma ou não

```js forma.js
const a = { sabor: 'uva', bolas: 2 }
const b = { sabor: 'coco', bolas: 1 }
const c = { bolas: 1, sabor: 'coco' }     // outra ordem
const d = { sabor: 'uva', bolas: 2 }
d.calda = true                            // ganhou uma a mais

console.log('a e b:', %HaveSameMap(a, b))
console.log('b e c:', %HaveSameMap(b, c))
console.log('a e d:', %HaveSameMap(a, d))
```

O resultado:

```text saída
a e b: true
b e c: false
a e d: false
```

Para você, `b` e `c` são iguais. Para o motor, são dois armários diferentes.

## Medir

```js medir.js
const iguais = Array.from({ length: 1000 }, (_, i) => ({ a: 1, b: 2, c: 3, valor: i }))
const chaves = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const variados = Array.from({ length: 1000 }, (_, i) => {
  const o = {}
  for (let k = 0; k < (i % 8) + 1; k++) o[chaves[(i + k) % 8]] = k   // ordens diversas
  o.valor = i
  return o
})

const criar = () => new Function('l', 'let t = 0; for (const o of l) t += o.valor; return t')
function cronometrar(lista) {
  const f = criar()
  for (let i = 0; i < 2000; i++) f(lista)          // aquece
  const t = performance.now()
  for (let i = 0; i < 5000; i++) f(lista)
  return performance.now() - t
}
console.log('com formas iguais foi mais rápido?', cronometrar(iguais) < cronometrar(variados))
```

O resultado:

```text saída
com formas iguais foi mais rápido? true
```

## Três graus

| Nome | Formas vistas naquele ponto | Velocidade |
| --- | --- | --- |
| Monomórfico | Uma | Ótima |
| Polimórfico | De duas a quatro | Boa |
| Megamórfico | Mais do que isso | Procura em uma tabela geral |

## Hábitos que ajudam, de graça

- Crie objetos **com todas as propriedades**, mesmo que algumas sejam `null`.
- Use uma **função** ou **classe** que cria sempre do mesmo jeito.
- Em vez de `delete obj.calda`, faça `obj.calda = undefined`, ou crie outro sem ela.
- Chaves que entram e saem o tempo todo: use **`Map`**.

> [!atencao] Não reescreva o projeto por isso
>
> Nenhuma tela ficou lenta por causa da ordem de duas propriedades. Escreva o código claro. Só olhe para isto quando a gravação do painel Performance apontar uma função **sua** como a mais cara.
