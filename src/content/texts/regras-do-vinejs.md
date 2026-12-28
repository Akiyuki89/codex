> [!definicao]
>
> O **VineJS** é a biblioteca de validação do ecossistema Adonis. Você escolhe um **tipo**, como texto ou número, e encadeia **regras**, como tamanho mínimo ou formato de e-mail.

> [!analogia] A seleção das laranjas
>
> As laranjas rolam por uma calha. Na primeira parada, sai o que não é laranja. Na seguinte, saem as pequenas. Depois, as amassadas. Quem chega ao fim passou por **todas** as paradas, em ordem. Cada regra do Vine é uma parada da calha.

```animacao
selecao-das-laranjas-adonisjs
```

## Os tipos

| Tipo | Aceita | Regras úteis |
| --- | --- | --- |
| `vine.string()` | Texto | `minLength`, `maxLength`, `email`, `url`, `uuid`, `regex`, `in` |
| `vine.number()` | Número, até em texto | `min`, `max`, `range`, `positive`, `withoutDecimals` |
| `vine.boolean()` | `true`, `"1"`, `"on"` e os opostos | |
| `vine.date()` | Data como `2027-03-10` | `after`, `before`, `afterField` |
| `vine.enum([...])` | Um da lista | |
| `vine.array(...)` | Lista | `minLength`, `distinct`, `notEmpty` |
| `vine.object({...})` | Objeto | |
| `vine.accepted()` | Caixinha marcada | |

O texto tem prontos para o Brasil: `mobile({ locale: ['pt-BR'] })` confere celular e `postalCode({ countryCode: ['BR'] })` confere CEP.

## Um validador completo

```ts app/validators/quarto.ts
import vine from '@vinejs/vine'
import type { Infer } from '@vinejs/vine/types'

export const criarQuartoValidator = vine.create({
  nome: vine.string().minLength(2).maxLength(60).unique({ table: 'quartos', column: 'nome' }),
  diariaCentavos: vine.number().withoutDecimals().positive(),
  vista: vine.enum(['lago', 'serra', 'jardim']),
  descricao: vine.string().nullable(),
  comodidades: vine.array(vine.number().exists({ table: 'comodidades', column: 'id' })).distinct(),
  contato: vine.object({
    celular: vine.string().mobile({ locale: ['pt-BR'] }),
    email: vine.string().email().normalizeEmail().optional(),
  }),
})

export type DadosDoQuarto = Infer<typeof criarQuartoValidator>
```

O `unique` pergunta ao banco se já existe. O `exists` pergunta se o item é real. O `Infer` cria o tipo a partir do validador, e você não escreve a mesma lista duas vezes.

Vamos mandar um pedido cheio de problemas:

```ts rascunho.ts
import { criarQuartoValidator } from '#validators/quarto'

const [erro] = await criarQuartoValidator.tryValidate({
  nome: 'Ipê',
  diariaCentavos: 199.9,
  vista: 'mar',
  comodidades: [1, 99],
  contato: { celular: '123' },
})

for (const { field, rule, message } of erro!.messages) {
  console.log(field.padEnd(16), rule.padEnd(16), message)
}
```

```text Saída
nome             database.unique  The nome has already been taken
diariaCentavos   withoutDecimals  The diariaCentavos field must be an integer
vista            enum             The selected vista is invalid
descricao        required         The descricao field must be defined
comodidades.1    database.exists  The selected 1 is invalid
contato.celular  mobile           The celular field must be a valid mobile phone number
```

Repare em `descricao`: ela é `nullable`, e mesmo assim deu erro por não ter vindo.

## Faltar não é o mesmo que ser nulo

| Você escreve | Campo ausente | Valor `null` |
| --- | --- | --- |
| Nada | Erro | Erro |
| `.nullable()` | Erro | Passa como `null` |
| `.optional()` | Some do resultado | Some do resultado |
| `.optional().nullable()` | Some do resultado | Passa como `null` |

Isso faz diferença ao editar. Ausente quer dizer “não mexa”. Nulo quer dizer “apague”.

## Editar sem brigar com o próprio nome

Na edição, o `unique` acusaria o **próprio** quarto. Passe o id como informação extra, a **metadata**:

```ts app/validators/quarto.ts
export const editarQuartoValidator = vine.withMetaData<{ quartoId: number }>().create({
  nome: vine.string().unique({
    table: 'quartos',
    column: 'nome',
    filter: (consulta, _valor, campo) => {
      consulta.whereNot('id', campo.meta.quartoId)
    },
  }),
})
```

```ts rascunho.ts
import { editarQuartoValidator } from '#validators/quarto'

const dados = { nome: 'Ipê' }
console.log(await editarQuartoValidator.validate(dados, { meta: { quartoId: 2 } }))

const [erro] = await editarQuartoValidator.tryValidate(dados, { meta: { quartoId: 1 } })
console.log(erro!.messages[0].message)
```

```text Saída
{ nome: 'Ipê' }
The nome has already been taken
```

O quarto 2 pode continuar Ipê. O quarto 1 não pode virar Ipê. No controller, o segundo argumento do `validateUsing` recebe o mesmo `{ meta }`.

> [!sim] Barato primeiro
>
> Ponha as regras de formato antes de `unique` e `exists`. Se o formato falha, a consulta ao banco nem acontece.

> [!nao] unique não substitui o banco
>
> Dois pedidos no mesmo instante passam pelos dois `unique`. Quem garante de verdade é o índice único da [migration](/conceitos/migrations-no-adonis).

> [!atencao] Limite tudo
>
> Texto sem `maxLength` e lista sem `maxLength` aceitam o que couber no corpo do pedido. Um limite razoável em cada campo evita consulta lenta, tela quebrada e abuso.
