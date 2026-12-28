> [!definicao]
>
> **CRUD** são as quatro operações básicas com dados: criar, ler, atualizar e apagar (*create, read, update, delete*). No Lucid, todas partem do model.

> [!analogia] O caderno de fiado
>
> Na venda da esquina há um caderno. Cliente novo ganha uma linha: **criar**. “Quanto devo?”: **ler**. Pagou metade, corrige o número: **atualizar**. Quitou, risca: **apagar**. O banco é o caderno, e o que você faz com ele são sempre essas quatro coisas.

```animacao
caderno-de-fiado-adonisjs
```

## Criar

```ts rascunho.ts
import Quarto from '#models/quarto'

const cedro = await Quarto.create({
  nome: 'Cedro',
  capacidade: 3,
  diariaCentavos: 27000,
})

console.log(cedro.id, cedro.nome, cedro.$isPersisted)
```

```text Saída
5 Cedro true
```

O `$isPersisted` responde “já está no banco?”. Para várias linhas, `createMany([...])` grava todas ou nenhuma.

## Ler

```ts rascunho.ts
import Quarto from '#models/quarto'

const primeiro = await Quarto.find(1)
const perdido = await Quarto.find(99)
const porNome = await Quarto.findBy('nome', 'Ipê')
console.log(primeiro?.nome, perdido, porNome?.id)

try {
  await Quarto.findOrFail(99)
} catch (erro) {
  console.log(erro.code, erro.status)
}
```

```text Saída
Jatobá null 2
E_ROW_NOT_FOUND 404
```

O `find` devolve `null` e deixa a decisão com você. O `findOrFail` lança um erro. Numa rota, esse erro vira sozinho uma resposta **404**, sem nenhum `if`. É o mais usado nos controllers.

## Atualizar

```ts rascunho.ts
import Quarto from '#models/quarto'

const quarto = await Quarto.findOrFail(1)

quarto.merge({ diariaCentavos: 26000, capacidade: 2 })
console.log(quarto.$dirty)
await quarto.save()

console.log(quarto.diariaCentavos, quarto.$isDirty)
```

```text Saída
{ diariaCentavos: 26000 }
26000 false
```

O `$dirty` mostra o que mudou de verdade. A capacidade já era 2, então ela não aparece. O `save` só envia ao banco o que está ali, e preenche o `updatedAt`.

> [!nao] fill não é merge
>
> O `fill` **limpa** tudo antes de preencher. Para editar uma parte, use `merge`.

## Apagar

```ts rascunho.ts
import Quarto from '#models/quarto'

const pitanga = await Quarto.findByOrFail('nome', 'Pitanga')
await pitanga.delete()

console.log(pitanga.$isDeleted, await Quarto.findBy('nome', 'Pitanga'))
```

```text Saída
true null
```

Se houver reservas apontando para o quarto, o banco recusa. A chave estrangeira protege. Muitas vezes o melhor é não apagar: marque `ativo` como falso e preserve o histórico.

## Buscar ou criar

```ts rascunho.ts
import Comodidade from '#models/comodidade'

const lareira = await Comodidade.firstOrCreate({ nome: 'Lareira' })
const deNovo = await Comodidade.firstOrCreate({ nome: 'Lareira' })
console.log(lareira.id === deNovo.id)
```

```text Saída
true
```

O `updateOrCreate(busca, dados)` é o irmão que também atualiza quando já existe. Os dois são ótimos para importar uma planilha sem duplicar.

## Uma linha ou muitas

```ts rascunho.ts
import Quarto from '#models/quarto'

const mudados = await Quarto.query().where('capacidade', 2).update({ diariaCentavos: 20000 })
console.log(mudados)
```

```text Saída
[ 2 ]
```

O banco faz tudo num comando só, sem trazer nenhuma linha. É muito mais rápido, com um preço: os [hooks](/conceitos/escopos-e-hooks-do-lucid) do model **não rodam**, e o `updatedAt` não muda.

> [!sim] Só o que você validou
>
> Passe para `create` e `merge` o resultado do `validateUsing`, nunca o `request.all()`. O Lucid até recusa um campo que não existe na tabela, mas aceita `cargo: 'gerente'`, que existe.

> [!atencao] where antes de delete
>
> `Quarto.query().delete()` sem `where` apaga a tabela inteira, sem perguntar. Ao escrever uma operação em massa, escreva o `where` primeiro.
