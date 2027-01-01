> [!definicao]
>
> Um objeto **aninhado** é um objeto guardado dentro de outro: um pedido tem um endereço, que tem uma cidade. O tipo acompanha o mesmo desenho, andar por andar.

> [!analogia] Caixa dentro de caixa
>
> Uma remessa grande traz caixas menores dentro. Se a etiqueta de fora tentar descrever **tudo**, até a cor da fita da última caixinha, fica um cartaz de dois metros. O Téo faz diferente: cada caixa tem a **sua** etiqueta, e a de fora diz só "contém: 1 endereço, 3 itens".

```animacao
caixa-dentro-de-caixa-ts
```

## O cartaz de dois metros

Funciona, mas ninguém consegue ler nem reaproveitar:

```ts
type Pedido = {
  cliente: string
  endereco: { rua: string; cidade: string; referencia?: { texto: string } }
  itens: { nome: string; peso: number }[]
}
```

## Uma etiqueta para cada caixa

```ts pedido.ts
type Referencia = { texto: string }

type Endereco = {
  rua: string
  cidade: string
  referencia?: Referencia
}

type Item = { nome: string; peso: number }

type Pedido = {
  cliente: string
  endereco: Endereco
  itens: Item[]
}

const pedido: Pedido = {
  cliente: 'Lia',
  endereco: { rua: 'Rua da Aurora', cidade: 'Recife' },
  itens: [
    { nome: 'livros', peso: 6 },
    { nome: 'canecas', peso: 2 },
  ],
}

const pesoTotal = pedido.itens.reduce((soma, item) => soma + item.peso, 0)

console.log(pedido.endereco.cidade, pesoTotal)
console.log(pedido.endereco.referencia?.texto ?? 'sem referência')
```

O resultado:

```text saída
Recife 8
sem referência
```

Agora uma função pode pedir só um `Endereco`, sem conhecer o pedido inteiro.

## O erro mostra o caminho

Um engano lá no fundo aparece com o lugar exato:

```ts fundo.ts
type Item = { nome: string; peso: number }
type Pedido = { cliente: string; itens: Item[] }

const pedido: Pedido = {
  cliente: 'Lia',
  itens: [
    { nome: 'livros', peso: 6 },
    { nome: 'canecas', peso: 'leve' },
  ],
}
```

O resultado:

```text saída
fundo.ts:8:24 - error TS2322: Type 'string' is not assignable to type 'number'.

8     { nome: 'canecas', peso: 'leve' },
                         ~~~~

  fundo.ts:1:29 - The expected type comes from property 'peso' which is declared here on type 'Item'
    1 type Item = { nome: string; peso: number }
                                  ~~~~
```

O sublinhado cai em cima do `peso` do segundo item. Isso só acontece porque o objeto foi escrito **com anotação** (`: Pedido`).

## Pegar o tipo de um pedaço

Se o pedaço não tem nome próprio, peça com colchetes:

```ts pedaco.ts
type Pedido = {
  endereco: { rua: string; cidade: string }
  itens: { nome: string; peso: number }[]
}

type Endereco = Pedido['endereco']
//   ^?
type Item = Pedido['itens'][number]
//   ^?
```

O resultado:

```text saída
type Endereco = {
    rua: string;
    cidade: string;
}
type Item = {
    nome: string;
    peso: number;
}
```

`[number]` quer dizer "um item qualquer da lista".

## Quando o caminho tem buracos

| Caminho | O que escrever |
| --- | --- |
| Tudo obrigatório | `pedido.endereco.cidade` |
| `referencia` pode faltar | `pedido.endereco.referencia?.texto` |
| `endereco` também pode faltar | `pedido.endereco?.referencia?.texto` |

Ponha o `?.` só onde há incerteza. Espalhar por garantia esconde um erro quando um campo obrigatório vier vazio.

> [!atencao] Copiar só copia o primeiro andar
>
> `{ ...pedido }` cria um pedido novo que **divide** o mesmo endereço com o antigo. Mudar a cidade de um muda a do outro. Para uma cópia completa, use `structuredClone(pedido)`.
