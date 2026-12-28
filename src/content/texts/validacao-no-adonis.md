> [!definicao]
>
> **Validar** é conferir se os dados que chegaram têm a forma certa, antes de usar. No Adonis, você descreve essa forma num **validador**, feito com a biblioteca **VineJS**, que já vem instalada.

> [!analogia] A nota contra a luz
>
> O caixa recebe uma nota de cem e olha contra a luz **antes** de dar o troco. Se for falsa, a conversa termina ali. Conferir depois não adianta: o troco já saiu. O validador é esse olhar, feito em todo pedido.

```animacao
nota-contra-a-luz-adonisjs
```

## O primeiro validador

Os validadores moram em `app/validators`, um arquivo por assunto. O comando `node ace make:validator reserva` cria o arquivo vazio:

```ts app/validators/reserva.ts
import vine from '@vinejs/vine'

export const criarReservaValidator = vine.create({
  quartoId: vine.number(),
  entrada: vine.date(),
  saida: vine.date().afterField('entrada'),
  pessoas: vine.number().min(1).max(6),
  recado: vine.string().maxLength(200).optional(),
})
```

Dá para ler em voz alta: a saída vem depois da entrada, o recado pode faltar.

## Usar na rota

```ts start/routes.ts
import { criarReservaValidator } from '#validators/reserva'

router.post('/reservas', async ({ request }) => {
  const dados = await request.validateUsing(criarReservaValidator)
  return { aceito: dados, noites: dados.saida.diff(dados.entrada, 'days').days }
})
```

```bash
curl http://localhost:3333/reservas \
  -d quartoId=2 -d entrada=2027-03-10 -d saida=2027-03-13 \
  -d pessoas=2 -d cargo=gerente
```

```json
{
  "aceito": {
    "quartoId": 2,
    "entrada": "2027-03-10T00:00:00.000+00:00",
    "saida": "2027-03-13T00:00:00.000+00:00",
    "pessoas": 2
  },
  "noites": 3
}
```

Três coisas aconteceram de uma vez. Ele **conferiu** as regras e ainda:

- **Converteu**: `"2"` virou o número 2, e as datas viraram objetos `DateTime`, da biblioteca Luxon. Por isso o cálculo de noites funciona.
- **Filtrou**: o `cargo=gerente`, que não foi declarado, sumiu.

## Quando algo está errado

```bash
curl http://localhost:3333/reservas \
  -d quartoId=dois -d entrada=2027-03-10 -d saida=2027-03-01 -d pessoas=2
```

```json Status 422
{
  "errors": [
    {
      "message": "The quartoId field must be a number",
      "rule": "number",
      "field": "quartoId"
    },
    {
      "message": "The saida field must be a date after entrada",
      "rule": "date.afterField",
      "field": "saida",
      "meta": {
        "otherField": "entrada",
        "expectedValue": "2027-03-10",
        "compare": "day"
      }
    }
  ]
}
```

Você não escreveu `if` nem `try`. O `validateUsing` lança um erro, e o Adonis monta a resposta. Vêm **todos** os problemas juntos, para a pessoa corrigir de uma vez. Num site com páginas, em vez do JSON, ele volta ao [formulário](/conceitos/formularios-no-adonis) com as mensagens.

## Conferir também o endereço

O validador enxerga outras partes do pedido pelos nomes `params`, `headers` e `cookies`:

```ts app/validators/quarto.ts
import vine from '@vinejs/vine'

export const verQuartoValidator = vine.create({
  params: vine.object({ id: vine.number().positive() }),
  pagina: vine.number().min(1).optional(),
})
```

## Tratar o erro você mesmo

Num caso especial, use `tryValidateUsing`:

```ts start/routes.ts
import { verQuartoValidator } from '#validators/quarto'

router.get('/quartos/:id', async ({ request, response }) => {
  const [erro, dados] = await request.tryValidateUsing(verQuartoValidator)
  if (erro) return response.badRequest({ campos: erro.messages.length })
  return { id: dados.params.id }
})
```

```bash
curl http://localhost:3333/quartos/2
curl http://localhost:3333/quartos/-1
```

```text Saída
{"id":2}
{"campos":1}
```

> [!sim] Na porta
>
> Valide na primeira linha do controller. Daí para dentro, o resto do código pode confiar.

> [!nao] Só no navegador não vale
>
> A checagem na tela ajuda a pessoa, mas qualquer um chama a sua API sem passar pela tela.

> [!atencao] Forma não é permissão
>
> O validador diz que `quartoId` é um número. Ele **não** diz que esta pessoa pode reservar, nem que o quarto está livre. Isso é trabalho das [policies](/conceitos/policies-do-adonis) e da regra de negócio.
