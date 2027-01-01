> [!definicao]
>
> O **Zod** é uma biblioteca que confere dados **com o programa rodando**. Você descreve o formato em um **esquema**, e ele faz duas coisas: recusa o que não combina e **gera o tipo** do TypeScript.

> [!analogia] O gabarito de metal
>
> A etiqueta diz "20 por 30". Mas quem garante que a caixa que chegou **mede** isso? Na entrada, a Lia tem um **gabarito de metal**: um molde em que a caixa precisa encaixar. Se não encaixa, volta. Se encaixa, a etiqueta é verdade. E a etiqueta é impressa a partir do próprio gabarito, e assim os dois nunca discordam.

```animacao
gabarito-de-metal-ts
```

## O problema

```ts problema.ts
interface Caixa {
  codigo: string
  peso: number
}

const caixa = JSON.parse('{"codigo":"A1","peso":"4"}') as Caixa

console.log(caixa.peso + 1)
```

O resultado:

```text saída
41
```

Deveria dar 5. O peso veio como **texto**, o `as` acreditou, e o erro virou um número errado, sem nenhum aviso.

## O esquema

```bash
npm install zod
```

```ts esquema.ts
import { z } from 'zod'

const Caixa = z.object({
  codigo: z.string().min(2),
  peso: z.number().positive(),
  nota: z.string().optional(),
})

type Caixa = z.infer<typeof Caixa>
//   ^?

const boa = Caixa.parse(JSON.parse('{"codigo":"A1","peso":4}'))
console.log(boa.peso + 1)

const ruim = Caixa.safeParse(JSON.parse('{"codigo":"A","peso":"4"}'))

if (!ruim.success) {
  for (const falha of ruim.error.issues) {
    console.log(falha.path.join('.'), '->', falha.message)
  }
}
```

O resultado:

```text saída
type Caixa = {
    codigo: string;
    peso: number;
    nota?: string | undefined;
}
5
codigo -> Too small: expected string to have >=2 characters
peso -> Invalid input: expected number, received string
```

O valor e o tipo têm o mesmo nome, `Caixa`, e convivem bem: um é usado no código, o outro, nas anotações.

## parse ou safeParse

| | `parse` | `safeParse` |
| --- | --- | --- |
| Dado bom | Devolve o dado | `{ success: true, data }` |
| Dado ruim | Lança um erro | `{ success: false, error }` |
| Bom para | Configuração, ao iniciar | Formulários e pedidos de usuários |

O retorno de `safeParse` é uma união discriminada: só há `data` depois de perguntar por `success`.

## As peças mais usadas

```ts pecas.ts
import { z } from 'zod'

const Pedido = z.object({
  zona: z.enum(['norte', 'sul']),
  itens: z.array(z.object({ codigo: z.string(), peso: z.coerce.number() })).min(1),
  entrega: z.discriminatedUnion('tipo', [
    z.object({ tipo: z.literal('moto') }),
    z.object({ tipo: z.literal('caminhao'), eixos: z.number() }),
  ]),
  urgente: z.boolean().default(false),
})

const pedido = Pedido.parse({
  zona: 'sul',
  itens: [{ codigo: 'A1', peso: '4' }],
  entrega: { tipo: 'moto' },
  cupom: 'X',
})

console.log(pedido)
```

O resultado:

```text saída
{
  zona: 'sul',
  itens: [ { codigo: 'A1', peso: 4 } ],
  entrega: { tipo: 'moto' },
  urgente: false
}
```

Três coisas aconteceram. `z.coerce.number()` converteu `'4'` em número. `default` preencheu o que faltava. E o campo `cupom`, que não estava no esquema, foi **retirado**. Para recusar campos a mais, use `z.strictObject`.

## Onde conferir

**Só nas portas**

```fluxo
Entrou de fora | Rede, arquivo, formulário, variável de ambiente
Passe pelo esquema | Uma vez, na entrada
Dali em diante, confie no tipo | Sem conferir de novo em cada função
```

Conferir em toda função seria lento e cansativo. Conferir **na porta** resolve.

> [!nao] Não é a única
>
> Valibot e ArkType fazem o mesmo trabalho com outras escolhas de escrita e tamanho. A ideia de esquema com tipo derivado é igual.

> [!atencao] Duas verdades se separam com o tempo
>
> Não escreva a `interface Caixa` à mão **e** o esquema. Um dia alguém muda só um deles. Tire o tipo do esquema, com `z.infer`.
