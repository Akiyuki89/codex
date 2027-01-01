> [!definicao]
>
> `++` **soma um** a uma variável, e `--` **tira um**. É o operador dos contadores: quantas casquinhas saíram, quantas vidas restam, em que volta do laço estamos.

> [!analogia] A catraca da porta
>
> A catraca da sorveteria gira e soma um a cada pessoa. Com **++ depois**, ela anota o número que estava no visor e **depois** gira. Com **++ antes**, gira e **depois** anota. No fim do dia, as duas catracas mostram o mesmo total. A diferença está no papelzinho de cada pessoa.

```animacao
catraca-da-porta-js
```

## Sozinho na linha: tanto faz

```js contador.js
let clientes = 0

clientes++
clientes++
++clientes
clientes--

console.log(clientes)
```

O resultado:

```text saída
2
```

Três entraram e um saiu: dois. Este é o uso de 99% do tempo.

## No meio de outra conta: muda

```js antes-depois.js
let a = 5
const papel = a++
console.log('papel:', papel, '| visor:', a)

let b = 5
const papel2 = ++b
console.log('papel:', papel2, '| visor:', b)
```

O resultado:

```text saída
papel: 5 | visor: 6
papel: 6 | visor: 6
```

| Escrita | Leia como | O que entrega |
| --- | --- | --- |
| `a++` | "Use, e depois some" | O valor **antigo** |
| `++a` | "Some, e depois use" | O valor **novo** |

## Onde você mais vai ver

```js laco.js
for (let i = 1; i <= 3; i++) {
  console.log('Casquinha', i)
}
```

O resultado:

```text saída
Casquinha 1
Casquinha 2
Casquinha 3
```

Aqui ninguém usa o que o `i++` entrega, então a posição não muda nada.

## Só funciona com variável que pode mudar

```js constante.js
const fixo = 5
fixo++
```

O resultado:

```text saída
TypeError: Assignment to constant variable.
```

Somar um **é** dar outro valor. Por isso `const` recusa.

> [!atencao] Não economize uma linha
>
> `lista[i++] = x` faz duas coisas ao mesmo tempo, e quem lê precisa parar para pensar. Duas linhas claras custam menos do que um defeito às seis da tarde de sexta.
