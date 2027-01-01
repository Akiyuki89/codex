> [!definicao]
>
> Em um tipo genérico, **`out T`** declara "T só **sai** daqui", e **`in T`**, "T só **entra** aqui". É uma promessa sobre a direção, que o conferente verifica.

> [!analogia] Porta de saída, porta de entrada
>
> O Téo pinta placas nas portas do galpão: "**só saída**" e "**só entrada**". Quem conhece o lugar já sabia pela posição da esteira. A placa serve para **avisar quem reforma**: se alguém instalar uma esteira que entra pela porta de saída, a placa mostra o engano.

```animacao
placas-nas-portas-ts
```

## As placas

```ts placas.ts
interface Fornecedor<out T> {
  buscar(): T
}

interface Recebedor<in T> {
  guardar: (item: T) => void
}

interface Cofre<in out T> {
  buscar(): T
  guardar: (item: T) => void
}

const fornecedor: Fornecedor<string> = { buscar: () => 'A1' }
const geral: Fornecedor<string | number> = fornecedor

console.log(geral.buscar())
```

O resultado:

```text saída
A1
```

A troca de `Fornecedor<string>` por `Fornecedor<string | number>` passa com ou sem a placa. A anotação não **cria** a permissão: descreve o que já era verdade.

## A placa errada

```ts errada.ts
interface Fornecedor<out T> {
  buscar(): T
  devolver: (item: T) => void
}
```

O resultado:

```text saída
errada.ts:1:22 - error TS2636: Type 'Fornecedor<sub-T>' is not assignable to type 'Fornecedor<super-T>' as implied by variance annotation.
  Types of property 'devolver' are incompatible.
    Type '(item: sub-T) => void' is not assignable to type '(item: super-T) => void'.
      Types of parameters 'item' and 'item' are incompatible.
        Type 'super-T' is not assignable to type 'sub-T'.

1 interface Fornecedor<out T> {
                       ~~~~~
```

Alguém acrescentou um método que **recebe** T. A placa dizia "só saída", e o erro apareceu na própria interface. Sem ela, o problema só surgiria longe dali, onde uma troca deixaria de funcionar.

## Não muda o comportamento

Um engano comum é usar `out` para "forçar" uma troca. Não funciona: se o formato não permite, o conferente recusa a placa. Ela só é consultada ao comparar dois usos do **mesmo** tipo, como `Fornecedor<A>` e `Fornecedor<B>`.

| Anotação | T aparece em | Troca permitida |
| --- | --- | --- |
| `out T` | Retornos e campos `readonly` | Por um mais específico |
| `in T` | Parâmetros | Por um mais geral |
| `in out T` | Nos dois | Só o exato |
| Nenhuma | Qualquer lugar | O conferente descobre |

## Quando usar

```ramos
Preciso anotar?
Código comum do dia a dia -> Não
Biblioteca com um contrato que outros vão estender -> Pode ajudar, como documentação conferida
Tipo que se refere a si mesmo e confunde o conferente -> Sim
A checagem está lenta, e a medição aponta este tipo -> Talvez, com medição antes e depois
```

A documentação do TypeScript recomenda **não** usar a anotação na maioria dos casos, justamente porque a descoberta automática é mais exata.

## De onde vem a ideia

C# e Kotlin têm as mesmas palavras, e lá elas são **necessárias** para liberar a troca. Em TypeScript, chegaram na versão 4.7, de 2022, e são um complemento.

> [!nao] Outro in e outro const
>
> `in` também aparece em `'peso' in caixa` e em `[K in Nomes]`. São três usos sem relação entre si. O que conta é o lugar: aqui, ele vem dentro dos sinais `<>` da declaração.

> [!atencao] Só em class, interface e type de objeto
>
> Uma função genérica não aceita `in` nem `out`. A direção é uma propriedade de quem **guarda** o tipo, e a função não guarda nada.
