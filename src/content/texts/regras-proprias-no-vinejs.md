> [!definicao]
>
> Uma **regra própria** é uma função sua que participa do validador como se fosse nativa. Uma **mensagem própria** troca o texto padrão, que vem em inglês, pelo seu.

> [!analogia] As regras do condomínio
>
> A lei da cidade já proíbe barulho de madrugada. O prédio não precisa reescrever isso. Ele só **acrescenta** o que é dele: mudança só até as 18h, cachorro no elevador de serviço. E escreve no mural de um jeito que o morador entende. O Vine traz a lei; você traz o regimento.

```animacao
regras-do-condominio-adonisjs
```

## Uma regra da pousada

Na alta temporada, a estadia mínima é de duas noites. A regra recebe o valor, as opções e o **campo**:

```ts app/validators/regras/noites_minimas.ts
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'

type Opcoes = { desde: string; noites: number }

export const noitesMinimas = vine.createRule((valor, opcoes: Opcoes, campo) => {
  if (!campo.isValid) return

  const entrada = DateTime.fromISO(campo.parent[opcoes.desde])
  const noites = (valor as DateTime).diff(entrada, 'days').days
  if (noites < opcoes.noites) {
    campo.report('Fique pelo menos {{ noites }} noites', 'noitesMinimas', campo, {
      noites: opcoes.noites,
    })
  }
})
```

- `campo.isValid` diz se as regras anteriores passaram. Se não, a sua não precisa opinar.
- `campo.parent` é o objeto que está sendo validado. É ali que está a outra data, ainda como texto.
- `campo.report` registra o problema: texto padrão, **código** da regra, campo e os dados do texto.

Para usar, encaixe com `.use`:

```ts app/validators/reserva.ts
import vine from '@vinejs/vine'
import { noitesMinimas } from '#validators/regras/noites_minimas'

export const criarReservaValidator = vine.create({
  entrada: vine.date(),
  saida: vine
    .date()
    .afterField('entrada')
    .use(noitesMinimas({ desde: 'entrada', noites: 2 })),
})
```

```ts rascunho.ts
import { criarReservaValidator } from '#validators/reserva'

const curta = { entrada: '2027-01-10', saida: '2027-01-11' }
const [erro] = await criarReservaValidator.tryValidate(curta)
console.log(erro!.messages)
```

```text Saída
[
  {
    message: 'Fique pelo menos 2 noites',
    rule: 'noitesMinimas',
    field: 'saida',
    meta: { noites: 2 }
  }
]
```

## Regra que consulta o banco

A função pode ser `async`. Esta recusa um quarto fora de uso, e se encaixa do mesmo jeito, com `vine.number().use(quartoAtivo())`:

```ts app/validators/regras/quarto_ativo.ts
import vine from '@vinejs/vine'
import Quarto from '#models/quarto'

export const quartoAtivo = vine.createRule(async (valor, _opcoes: undefined, campo) => {
  if (!campo.isValid) return
  const quarto = await Quarto.find(valor as number)
  if (!quarto?.ativo) {
    campo.report('Este quarto não está disponível', 'quartoAtivo', campo)
  }
})
```

## Mensagens em português

Um arquivo resolve para o projeto inteiro. No kit de API ele já existe:

```ts start/validator.ts
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

vine.messagesProvider = new SimpleMessagesProvider(
  {
    'required': 'Preencha {{ field }}',
    'email': 'Escreva um e-mail válido, como ana@exemplo.com',
    'minLength': '{{ field }} precisa de pelo menos {{ min }} letras',
    'database.unique': 'Já existe um cadastro com este {{ field }}',
    'senha.minLength': 'A senha precisa de pelo menos {{ min }} letras',
  },
  { nome: 'o nome', email: 'e-mail' }
)
```

A chave é o **código** da regra, como `minLength`, ou o campo e a regra, como `senha.minLength`. A mais específica ganha. O segundo objeto dá nomes amigáveis aos campos.

```ts rascunho.ts
import vine from '@vinejs/vine'

const cadastro = vine.create({
  nome: vine.string(),
  email: vine.string().email().unique({ table: 'users', column: 'email' }),
  senha: vine.string().minLength(8),
})
const [erro] = await cadastro.tryValidate({ email: 'bia@pousada.test', senha: '123' })
for (const { message } of erro!.messages) console.log(message)
```

```text Saída
Preencha o nome
Já existe um cadastro com este e-mail
A senha precisa de pelo menos 8 letras
```

Se o arquivo não existir no seu projeto, crie com `node ace make:preload validator`. Sistema em vários idiomas? O [i18n](/conceitos/i18n-no-adonis) assume as mensagens.

> [!sim] Regra reutilizável
>
> Crie uma quando a mesma checagem aparecer em dois validadores, como CPF ou placa de carro.

> [!nao] Não ponha o negócio todo aqui
>
> Conferir se o quarto está livre naquelas datas precisa de uma [transação](/conceitos/transacoes-no-lucid). Entre a validação e a gravação, outra pessoa pode reservar.

> [!atencao] O código é um contrato
>
> O aplicativo que consome a sua API deve olhar para `rule`, e não para o texto da mensagem. O texto você vai melhorar mil vezes; o código, evite mudar.
