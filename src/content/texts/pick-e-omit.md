> [!definicao]
>
> **`Pick<Motorista, 'nome' | 'placa'>`** cria um tipo só com **esses** campos. **`Omit<Motorista, 'senha'>`** cria um tipo com **todos, menos** esse.

> [!analogia] Mala de viagem
>
> Há dois jeitos de arrumar a mala. "**Leve só** a escova e a camisa": isso é o Pick. "**Leve tudo, menos** o guarda-chuva": isso é o Omit. Se amanhã comprarem um chapéu, no primeiro jeito ele **fica em casa**. No segundo, ele **vai junto**.

```animacao
arrumar-a-mala-ts
```

## Os dois

```ts dois.ts
interface Motorista {
  id: string
  nome: string
  placa: string
  senha: string
}

type Cartao = Pick<Motorista, 'nome' | 'placa'>
//   ^?
type Publico = Omit<Motorista, 'senha'>
//   ^?
type Novo = Omit<Motorista, 'id'>
//   ^?
```

O resultado:

```text saída
type Cartao = {
    nome: string;
    placa: string;
}
type Publico = {
    id: string;
    nome: string;
    placa: string;
}
type Novo = {
    nome: string;
    placa: string;
    senha: string;
}
```

`Novo` é o formato de quem ainda vai ser cadastrado: o `id` só nasce no banco.

## Qual é mais seguro

Pense no que acontece quando alguém acrescentar `salario` ao `Motorista`:

| | `Pick` | `Omit` |
| --- | --- | --- |
| Campo novo | Fica de fora | Entra sozinho |
| Bom para | Dados que saem para fora | Variações internas do mesmo tipo |
| Se esquecer | Falta um campo, e alguém nota | Vaza um campo, e ninguém nota |

Para o que vai ao **público**, prefira `Pick`: só sai o que você escolheu.

## O tipo não apaga o campo

```ts vaza.ts
interface Motorista {
  nome: string
  senha: string
}

const lia: Motorista = { nome: 'Lia', senha: 'segredo' }

const publica: Omit<Motorista, 'senha'> = lia
console.log(JSON.stringify(publica))

const { senha, ...limpa } = lia
console.log(JSON.stringify(limpa))
```

O resultado:

```text saída
{"nome":"Lia","senha":"segredo"}
{"nome":"Lia"}
```

A primeira linha **vazou a senha**. O tipo escondeu o campo de você, e não de quem recebe o texto. Para tirar de verdade, crie um objeto novo, como na segunda.

## O nome errado

```ts errado.ts
interface Caixa {
  codigo: string
  peso: number
}

type A = Omit<Caixa, 'pesso'>
//   ^?
type B = Pick<Caixa, 'pesso'>
```

O resultado:

```text saída
type A = {
    codigo: string;
    peso: number;
}
errado.ts:8:22 - error TS2344: Type '"pesso"' does not satisfy the constraint 'keyof Caixa'.

8 type B = Pick<Caixa, 'pesso'>
                       ~~~~~~~
```

O `Pick` reclama, e o `Omit` fica calado e não tira nada. Se quiser a cobrança, crie a sua versão:

```ts rigido.ts
type OmitCerto<T, K extends keyof T> = Omit<T, K>

interface Caixa {
  codigo: string
  peso: number
}

type A = OmitCerto<Caixa, 'pesso'>
```

O resultado:

```text saída
rigido.ts:8:27 - error TS2344: Type '"pesso"' does not satisfy the constraint 'keyof Caixa'.

8 type A = OmitCerto<Caixa, 'pesso'>
                            ~~~~~~~
```

## Omit em uma união

Aplicado a uma união discriminada, o `Omit` **achata** as variantes:

```ts uniao.ts
type Volume =
  | { tipo: 'caixa'; id: string; peso: number }
  | { tipo: 'tubo'; id: string; diametro: number }

type Achatado = Omit<Volume, 'id'>
//   ^?

type OmitCada<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
type Mantido = OmitCada<Volume, 'id'>

const tubo: Mantido = { tipo: 'tubo', diametro: 9 }
console.log(tubo)
```

O resultado:

```text saída
type Achatado = {
    tipo: "caixa" | "tubo";
}
{ tipo: 'tubo', diametro: 9 }
```

No primeiro, sobrou só `tipo`: nem `peso`, nem `diametro`. A versão com `T extends unknown` abre a união e aplica o `Omit` em cada parte.

> [!atencao] Nem todo tipo derivado compensa
>
> `Pick<Omit<Partial<Motorista>, 'id'>, 'nome'>` é um quebra-cabeça. Às vezes, escrever `{ nome?: string }` diz mais com menos.
