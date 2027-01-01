> [!definicao]
>
> Dentro de um tipo mapeado, **`as`** muda o **nome** do campo que está saindo. E, se o novo nome for `never`, o campo **não sai**. Com isso, a mesma ferramenta renomeia e filtra.

> [!analogia] A máquina com carimbo de nome
>
> A máquina de etiquetas ganhou uma segunda estação. Depois de ler a linha, ela pergunta: "com que **nome** isto sai?". Pode sair "peso", pode sair "**novoPeso**", ou pode cair na **lixeira** e não sair.

```animacao
estacao-do-nome-ts
```

## Renomear

```ts renomear.ts
interface Caixa {
  codigo: string
  peso: number
}

type Leitores<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K]
}

type LeitoresDaCaixa = Leitores<Caixa>
//   ^?

const leitores: LeitoresDaCaixa = {
  getCodigo: () => 'A1',
  getPeso: () => 4,
}
console.log(leitores.getPeso())
```

O resultado:

```text saída
type LeitoresDaCaixa = {
    getCodigo: () => string;
    getPeso: () => number;
}
4
```

Por que `string & K`? Uma chave também pode ser número ou símbolo, e só textos podem ser montados. O `&` fica com a parte que é texto.

## Jogar fora

```ts fora.ts
interface Motorista {
  nome: string
  senha: string
  placa: string
}

type Publico = {
  [K in keyof Motorista as K extends 'senha' ? never : K]: Motorista[K]
}

const publico: Publico = { nome: 'Lia', placa: 'ABC1D23' }
console.log(publico)

type Conferir = keyof Publico & string
const campo: Conferir = 'senha'
```

O resultado:

```text saída
fora.ts:15:7 - error TS2322: Type '"senha"' is not assignable to type 'Conferir'.

15 const campo: Conferir = 'senha'
         ~~~~~
```

É o que o `Omit` faz. Feito à mão, você pode filtrar por **qualquer** critério.

## Filtrar pelo tipo do valor

"Quero só os campos que são números":

```ts numeros.ts
interface Caixa {
  codigo: string
  peso: number
  altura: number
  fragil: boolean
}

type SoDoTipo<T, Tipo> = {
  [K in keyof T as T[K] extends Tipo ? K : never]: T[K]
}

type Medidas = SoDoTipo<Caixa, number>
//   ^?

function somar(medidas: Medidas) {
  return Object.values(medidas).reduce((soma, valor) => soma + valor, 0)
}

console.log(somar({ peso: 4, altura: 30 }))
```

O resultado:

```text saída
type Medidas = {
    peso: number;
    altura: number;
}
34
```

A pergunta mudou de lugar: em vez do **nome**, olha-se para `T[K]`, o **valor**.

## De uma união para um objeto

O laço pode percorrer uma união de **objetos** e usar um campo deles como nome:

```ts eventos.ts
type Evento = { tipo: 'pesou'; quilos: number } | { tipo: 'saiu'; placa: string }

type Tratadores = {
  [E in Evento as E['tipo']]: (evento: E) => void
}

const tratadores: Tratadores = {
  pesou: (evento) => console.log(evento.quilos, 'kg'),
  saiu: (evento) => console.log('placa', evento.placa),
}

tratadores.pesou({ tipo: 'pesou', quilos: 4 })
```

O resultado:

```text saída
4 kg
```

Cada função recebe o evento **certo**, e esquecer um tratador é erro.

| Quero | Escreva depois do `as` |
| --- | --- |
| Pôr um prefixo | `` `novo${Capitalize<string & K>}` `` |
| Tirar um campo | `K extends 'senha' ? never : K` |
| Filtrar pelo valor | `T[K] extends number ? K : never` |
| Usar um campo interno como nome | `E['tipo']` |

> [!atencao] O objeto não se renomeia sozinho
>
> O tipo `getPeso` não cria a função `getPeso`. Alguém precisa montar o objeto de verdade, e nessa parte costuma aparecer um `as`.
