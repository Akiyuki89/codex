> [!definicao]
>
> Se você não escreve o tipo do retorno, o TypeScript olha todos os `return` e **calcula**. Se escreve, ele passa a **cobrar**: a função precisa devolver aquilo. A diferença está em **onde o erro aparece**.

> [!analogia] Deduzir ou prometer
>
> O Téo vê uma caixa saindo da máquina e anota: "essa máquina faz caixas médias". Foi **deduzido**. Um dia a máquina solta uma torta, e ele anota "faz caixas médias **ou tortas**", sem reclamar. Se houvesse um **contrato** dizendo "só médias", o alarme tocaria na máquina, e não no cliente.

```animacao
deduzir-ou-prometer-ts
```

## Ele acerta sozinho

```ts inferido.ts
function resumir(codigo: string, peso: number) {
//       ^?
  return { codigo, peso, pesado: peso > 30 }
}

const dobro = (peso: number) => peso * 2
//    ^?
```

O resultado:

```text saída
function resumir(codigo: string, peso: number): {
    codigo: string;
    peso: number;
    pesado: boolean;
}
const dobro: (peso: number) => number
```

Escrever isso à mão só repetiria o que o código já diz.

## O engano que a inferência engole

```ts engole.ts
function prazo(zona: string) {
//       ^?
  if (zona === 'norte') return 7
  if (zona === 'sul') return '3'
  return 5
}

const dias = prazo('sul')
console.log(dias + 1)
```

O resultado:

```text saída
function prazo(zona: string): "3" | 5 | 7
engole.ts:9:13 - error TS2365: Operator '+' cannot be applied to types 'string | number' and 'number'.

9 console.log(dias + 1)
              ~~~~~~~~
```

Um `'3'` com aspas entrou por engano. A inferência aceitou e anotou uma lista estranha de valores. O erro só aparece **lá embaixo**, na conta, longe da causa.

Com a promessa escrita:

```ts promessa.ts
function prazo(zona: string): number {
  if (zona === 'norte') return 7
  if (zona === 'sul') return '3'
  return 5
}
```

O resultado:

```text saída
promessa.ts:3:23 - error TS2322: Type 'string' is not assignable to type 'number'.

3   if (zona === 'sul') return '3'
                        ~~~~~~
```

Agora o dedo aponta a linha certa.

## Quando anotar

| Função | Sugestão |
| --- | --- |
| Exportada, usada em outros arquivos | Anote |
| Com vários `return` | Anote |
| Recursiva (chama a si mesma) | Anote: às vezes é obrigatório |
| Curta, usada ao lado | Deixe inferir |
| Callback de `map` e parecidos | Deixe inferir |
| Devolve um tipo calculado e comprido | Deixe inferir, ou dê nome ao tipo |

## Quando é obrigatório

Uma função que chama a si mesma pode deixar o TypeScript andando em círculos:

```ts circulo.ts
function contar(n: number) {
  return n === 0 ? contar(10) : contar(n - 1)
}
```

O resultado:

```text saída
circulo.ts:1:10 - error TS7023: 'contar' implicitly has return type 'any' because it does not have a return type annotation and is referenced directly or indirectly in one of its return expressions.

1 function contar(n: number) {
           ~~~~~~
```

Para saber o retorno, ele precisaria saber o retorno. A anotação `: number` quebra o círculo.

## Anotação larga demais apaga detalhes

```ts larga.ts
function zonaLarga(): string {
  return 'norte'
}

const zonaExata = () => 'norte' as const

const a = zonaLarga()
//    ^?
const b = zonaExata()
//    ^?
```

O resultado:

```text saída
const a: string
const b: "norte"
```

Prometer `string` é verdade, mas diz menos do que você sabe. Se o detalhe importa, prometa o tipo exato: `'norte' | 'sul'`.

> [!nao] Regras da equipe
>
> O typescript-eslint tem a regra `explicit-module-boundary-types`, que cobra a anotação só nas funções exportadas. É um bom meio-termo. Há também uma opção do TypeScript, `isolatedDeclarations`, que exige isso de quem publica bibliotecas.

> [!atencao] Anotar não converte
>
> `: number` em uma função que devolve `any` é aceito sem conferência. Se o valor veio de `JSON.parse`, a promessa é só uma esperança.
