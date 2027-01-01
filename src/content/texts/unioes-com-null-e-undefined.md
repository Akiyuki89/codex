> [!definicao]
>
> Com `strictNullChecks`, o vazio só entra se estiver escrito no tipo. Você o escreve com uma união: `string | null`, `Date | undefined`. Quem usa o valor é obrigado a tratar os dois casos.

> [!analogia] "Se houver" na etiqueta
>
> A etiqueta diz "entregue em: 14h" ou "**ainda não**". As duas são respostas honestas. O problema é a etiqueta que promete uma hora e vem em branco. O Téo prefere o aviso claro: quem lê "ainda não" sabe o que fazer.

```animacao
ainda-nao-entregue-ts
```

## Dizer que pode estar vazio

```ts entrega.ts
type Entrega = {
  cliente: string
  entregueAs: string | null
}

const entregas: Entrega[] = [
  { cliente: 'Lia', entregueAs: '14:00' },
  { cliente: 'Davi', entregueAs: null },
]

for (const entrega of entregas) {
  const hora = entrega.entregueAs ?? 'ainda não'
  console.log(`${entrega.cliente}: ${hora}`)
}
```

O resultado:

```text saída
Lia: 14:00
Davi: ainda não
```

Com `null` escrito no tipo, **criar** uma entrega sem preencher o campo também é erro. Você é obrigado a decidir.

## Confira cedo e saia

Em vez de um `if` dentro do outro, trate o vazio na primeira linha:

```ts cedo.ts
function mensagem(hora: string | null | undefined) {
  if (hora == null) return 'Sem previsão'

  const [horas, minutos] = hora.split(':')
  return `Chega às ${horas}h${minutos}`
}

console.log(mensagem('14:30'))
console.log(mensagem(null))
console.log(mensagem(undefined))
```

O resultado:

```text saída
Chega às 14h30
Sem previsão
Sem previsão
```

O `== null`, com **dois** iguais, é verdadeiro para `null` e para `undefined`, e para mais nada. É o único lugar em que muita equipe aceita dois iguais. Depois dele, `hora` é texto até o fim da função.

## A armadilha do zero

`||` e `if (valor)` tratam zero e texto vazio como se fossem nada:

```ts zero.ts
function taxa(valor: number | null) {
  const comBarras = valor || 10
  const comInterrogacao = valor ?? 10
  return [comBarras, comInterrogacao]
}

console.log('taxa nula:', taxa(null))
console.log('taxa zero:', taxa(0))
```

O resultado:

```text saída
taxa nula: [ 10, 10 ]
taxa zero: [ 10, 0 ]
```

Uma taxa de **zero** é uma resposta válida: entrega grátis. O `||` a trocou por 10. O `??` só age em `null` e `undefined`.

## null ou undefined?

| Situação | Sugestão |
| --- | --- |
| Campo que pode nem vir | `campo?: string` |
| Campo que sempre vem, às vezes vazio | `campo: string \| null` |
| Função que procura e pode não achar | Devolva `undefined`, como o `find` |
| Dado de banco ou de JSON | `null`, que é o que eles usam |

O mais importante é ser **constante** no projeto. Quem chama não deveria precisar lembrar qual dos dois vazios você escolheu.

## Uma lista com buracos

`filter` tira os vazios, e o TypeScript entende o resultado:

```ts buracos.ts
const horas = ['14:00', null, '16:20', undefined]

const validas = horas.filter((hora) => hora != null)
//    ^?
console.log(validas)
```

O resultado:

```text saída
const validas: string[]
[ '14:00', '16:20' ]
```

Antes da versão 5.5 era preciso escrever um predicado à mão para chegar a esse tipo.

> [!atencao] Não espalhe o vazio pelo programa
>
> Se dez funções aceitam `string | null`, dez funções precisam conferir. Trate o vazio **na entrada** e deixe o resto do código trabalhar com `string`.
