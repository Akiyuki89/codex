> [!definicao]
>
> Um **model** é a classe que representa **uma tabela**. Cada objeto dessa classe é **uma linha**. É nele que você põe o comportamento daquele dado: calcular, formatar, relacionar.

> [!analogia] A ficha do pet shop
>
> Cada bicho tem uma ficha com os mesmos campos: nome, espécie, peso. A ficha da Mel é **da Mel**. E quem trabalha ali sabe fazer coisas com a ficha: calcular a dose, marcar o banho. O modelo da ficha em branco é a classe. Cada ficha preenchida é um objeto.

```animacao
ficha-do-pet-shop-adonisjs
```

## O model mais curto possível

```bash
node ace make:model Hospede --migration
```

```text Saída
DONE:    create app/models/hospede.ts
DONE:    create database/migrations/1798408922112_create_hospedes_table.ts
```

```ts app/models/hospede.ts
import { HospedeSchema } from '#database/schema'

export default class Hospede extends HospedeSchema {}
```

Vazio, e já funciona: `HospedeSchema` nasceu da [migration](/conceitos/migrations-no-adonis) e traz todas as colunas. Se a tabela ganhar uma coluna, o model ganha junto.

## Dar comportamento

```ts app/models/quarto.ts
import { column } from '@adonisjs/lucid/orm'
import { QuartoSchema } from '#database/schema'

export default class Quarto extends QuartoSchema {
  @column({ consume: Boolean })
  declare ativo: boolean

  get diariaFormatada() {
    return (this.diariaCentavos / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  comporta(pessoas: number) {
    return this.ativo && pessoas <= this.capacidade
  }
}
```

```ts rascunho.ts
import Quarto from '#models/quarto'

const quarto = await Quarto.findByOrFail('nome', 'Ipê')

console.log(quarto.diariaFormatada)
console.log(quarto.comporta(3), quarto.comporta(5))
console.log(quarto.createdAt.isValid, typeof quarto.ativo)
```

```text Saída
R$ 380,00
true false
true boolean
```

A regra “cabe tanta gente?” ficou num lugar só. Nenhuma tela precisa refazer a conta.

## Por que declarar `ativo` de novo

O SQLite guarda verdadeiro como `1`. O `consume` diz como transformar o que vem do banco. Declarar uma coluna no model **substitui** a versão gerada. No PostgreSQL, que tem tipo booleano, isso não é necessário.

As opções mais usadas:

| Opção | Efeito |
| --- | --- |
| `consume` | Transforma o que vem do banco |
| `prepare` | Transforma o que vai para o banco |
| `serializeAs: null` | Esconde no JSON, como a senha |
| `serializeAs: 'preco'` | Troca o nome no JSON |
| `columnName: 'vl_diaria'` | Usa uma coluna com outro nome |

Para trocar o tipo de uma coluna no projeto inteiro, use `database/schema_rules.ts`. Assim, a classe já é gerada certa.

## O nome da tabela

O Lucid põe o nome da classe no plural, **em inglês**: `Quarto` vira `quartos`, `Hospede` vira `hospedes`. O português escapa em alguns casos. `Avaliacao` viraria `avaliacaos`. Diga o nome certo:

```ts app/models/avaliacao.ts
import { AvaliacoeSchema } from '#database/schema'

export default class Avaliacao extends AvaliacoeSchema {
  static table = 'avaliacoes'
}
```

E veja a classe gerada: `AvaliacoeSchema`, o “singular inglês” de `avaliacoes`. É feio, mas só aparece nessa linha.

> [!sim] Regra perto do dado
>
> Cálculo que usa só as colunas do quarto mora no `Quarto`.

> [!nao] Model não faz tudo
>
> Mandar e-mail, cobrar, falar com outro sistema: isso vai para um serviço. Um model de 800 linhas ninguém entende.

> [!atencao] Quem decide o JSON
>
> Devolver o model direto na resposta expõe **toda** coluna nova que a tabela ganhar. Numa API, use [transformers](/conceitos/transformers-no-adonis): eles listam o que sai.
