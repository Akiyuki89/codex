> [!definicao]
>
> Uma **mensagem de erro** do TypeScript é um bilhete com formato fixo: onde está o problema, um código e uma frase. Quase todas dizem a mesma coisa: "**veio isto, mas aqui só cabe aquilo**".

> [!analogia] O bilhete do conferente
>
> O conferente não grita. Ele prende um bilhete na caixa: "Corredor 3, prateleira 15. Regra 2322. **Veio vidro; esta prateleira é de livros**". Quem está começando vê um papel cheio de números e se assusta. Quem aprendeu a ler vai direto à última frase.

```animacao
bilhete-do-conferente-ts
```

## As partes do bilhete

```ts pedido.ts
type Pedido = { cliente: string; peso: number }

const pedido: Pedido = { cliente: 'Lia', peso: '4' }
```

O resultado:

```text saída
pedido.ts:3:42 - error TS2322: Type 'string' is not assignable to type 'number'.

3 const pedido: Pedido = { cliente: 'Lia', peso: '4' }
                                           ~~~~

  pedido.ts:1:34 - The expected type comes from property 'peso' which is declared here on type 'Pedido'
    1 type Pedido = { cliente: string; peso: number }
                                       ~~~~
```

| Pedaço | O que é |
| --- | --- |
| `pedido.ts:3:42` | Arquivo, linha 3, coluna 42 |
| `error TS2322` | O código, bom para pesquisar |
| `Type 'string'` | O que **veio** |
| `is not assignable to` | "não cabe em" |
| `type 'number'` | O que o lugar **aceita** |
| `~~~~` | O pedaço exato com problema |
| A segunda parte | Onde a regra foi escrita |

A ordem importa: primeiro o que você deu, depois o que era esperado.

## As frases que mais aparecem

| Em inglês | Em bom português |
| --- | --- |
| `Type 'A' is not assignable to type 'B'` | Veio A, aqui só cabe B |
| `Argument of type 'A' is not assignable to parameter of type 'B'` | O mesmo, em uma chamada de função |
| `Property 'x' does not exist on type 'Y'` | Em Y não há nada chamado x |
| `Property 'x' is missing in type 'Y'` | Faltou preencher x |
| `'x' is possibly 'undefined'` | x pode estar vazio, confira antes |
| `Cannot find name 'x'` | Não sei o que é x: falta criar ou importar |
| `Parameter 'x' implicitly has an 'any' type` | Falta a etiqueta de x |
| `Expected 2 arguments, but got 1` | Faltou um argumento |

## Mensagens longas: leia do fim

Com objetos dentro de objetos, a mensagem vira uma escada. Cada degrau entra mais fundo:

```ts rota.ts
type Rota = { motorista: { nome: string; contato: { telefone: string } } }

const dados = { motorista: { nome: 'Davi', contato: { telefone: 99887766 } } }
const rota: Rota = dados
```

O resultado:

```text saída
rota.ts:4:7 - error TS2322: Type '{ motorista: { nome: string; contato: { telefone: number; }; }; }' is not assignable to type 'Rota'.
  The types of 'motorista.contato.telefone' are incompatible between these types.
    Type 'number' is not assignable to type 'string'.

4 const rota: Rota = dados
        ~~~~
```

O **primeiro** degrau diz "a rota não serve". O **último** diz por quê: veio um número onde cabe texto. O degrau do meio mostra o caminho: `motorista.contato.telefone`.

## Em português, se ajudar

```bash
npx tsc --noEmit --locale pt-br pedido.ts
```

```text saída
pedido.ts(3,42): error TS2322: O tipo 'string' não pode ser atribuído ao tipo 'number'.
```

Ajuda a entender no começo. Para **pesquisar** na internet, use o texto em inglês ou o código `TS2322`: é assim que as outras pessoas escrevem.

## Um método

**Diante de uma lista de erros**

```fluxo
Vá ao primeiro da lista | Os outros podem ser consequência
Leia a última linha dele | É a causa
Passe o mouse nos dois lados | Compare o que veio com o que cabe
Decida quem está errado | O valor ou a etiqueta?
Confira de novo | A lista costuma encolher
```

O quarto passo é o mais importante. Às vezes o valor está certo, e quem está velha é a **etiqueta**.

## Calar um erro de propósito

Raramente, você sabe algo que o conferente não sabe. Um comentário pede silêncio na linha de baixo:

```ts calar.ts
// @ts-expect-error: a loja ainda manda o peso em texto
const peso: number = '4'

// @ts-expect-error
const destino: string = 'Recife'
```

O resultado:

```text saída
calar.ts:4:1 - error TS2578: Unused '@ts-expect-error' directive.

4 // @ts-expect-error
  ~~~~~~~~~~~~~~~~~~~
```

O primeiro comentário funcionou. O segundo virou erro, porque **não havia nada para calar**. Essa é a vantagem dele sobre o `// @ts-ignore`, que fica ali para sempre, mesmo depois de inútil.

> [!atencao] Não conserte no susto
>
> Trocar o tipo por `any` ou pôr `as` faz o bilhete sumir, e a caixa errada continua lá. Antes de calar, responda: "o que veio, e o que cabia?".
