> [!definicao]
>
> **Copiar o passado** (*backfill*) é levar os dados antigos para o formato novo enquanto o sistema funciona. Faz parte do método **expandir e contrair**: abrir espaço para o novo, conviver com os dois por um tempo e só depois remover o velho.

> [!analogia] O álbum escaneado
>
> A família quer passar os álbuns do avô para o computador. Combinam que **toda foto nova já vai para os dois lugares**. Depois, a cada noite, alguém escaneia dez páginas e coloca um clipe onde parou. Uma foto rasgada vai para um envelope, com um bilhete. No fim, contam as fotos dos dois lados antes de guardar os álbuns no sótão.

```animacao
album-escaneado-sebo
```

## A ordem evita o buraco

**Expandir e contrair**

```fluxo
Criar as tabelas novas -> Vender gravando nos dois lados -> Copiar o passado -> Conferir -> Ler só do novo -> Remover o antigo
```

Se a cópia viesse **antes** da gravação dupla, os pedidos feitos durante ela ficariam de fora. Com a gravação dupla ligada, todo pedido novo já nasce dos dois lados, e a cópia só precisa olhar para trás. Por isso, no nosso plano, ela só começa quando **todas as compras** passam pela loja nova: a antiga não sabe gravar nas tabelas novas.

```ts migracao/copiar.ts
// uso: node migracao/copiar.ts loja.db     Pode parar no meio e rodar de novo.
import type { DatabaseSync } from "node:sqlite";
import { setTimeout as esperar } from "node:timers/promises";
import { abrirBanco, deUmaVez } from "../src/infra/banco.ts";
import { type Movto, pedidoDoAntigo } from "../src/infra/tradutor.ts";

export async function copiarPedidos(banco: DatabaseSync, lote = 500, pausaMs = 20) {
  // Só o que ainda não existe do lado novo: o que a loja nova vendeu já está lá.
  const faltam = banco.prepare("select * from movto m where id > ? and not exists (select 1 from pedidos p where p.numero = m.id) order by id limit ?");
  const gravar = banco.prepare("insert into pedidos values (?, ?, ?, ?, ?, ?, ?, ?) on conflict (numero) do nothing");
  const estranhos: string[] = [];
  let copiados = 0, ultimo = 0;
  for (;;) {
    const linhas = faltam.all(ultimo, lote) as Movto[];
    if (!linhas.length) return { copiados, estranhos };
    deUmaVez(banco, () => {
      for (const m of linhas) {
        ultimo = m.id;
        try { copiados += Number(gravar.run(...pedidoDoAntigo(m)).changes); }
        catch (e) { estranhos.push((e as Error).message); } // anota e segue: uma linha ruim não para a mudança
      }
    });
    await esperar(pausaMs); // deixa a loja respirar entre um lote e outro
  }
}

export function conferirPedidos(banco: DatabaseSync) {
  const antigo = banco.prepare("select count(*) pedidos, cast(sum(round(vl * 100)) + sum(round(frete * 100)) as integer) centavos from movto").get();
  const novo = banco.prepare("select count(*) pedidos, sum(valor + frete) centavos from pedidos").get();
  return { antigo, novo, iguais: JSON.stringify(antigo) === JSON.stringify(novo) };
}

if (import.meta.main) {
  const banco = abrirBanco(process.argv[2] ?? "loja.db");
  console.log(await copiarPedidos(banco));
  console.log(conferirPedidos(banco));
}
```

## O que cada cuidado resolve

| Cuidado | Sem ele |
| --- | --- |
| Lotes de 500 | Uma transação gigante deixa a loja sem poder gravar |
| Pausa de 20 milésimos | A cópia disputa cada instante com quem está comprando |
| `not exists` e `do nothing` | Rodar duas vezes duplicaria pedidos ou pararia com erro |
| `id > ?` no lugar de `offset` | Cada lote releria tudo o que já passou |
| Lista de estranhos | Uma data ruim de 2015 pararia a cópia às três da manhã |

O `id > ?` tem outro papel: uma linha estranha **nunca entra** na tabela nova, e sem ele a cópia tentaria a mesma linha para sempre.

## A conferência

Terminar sem erro não prova que copiou certo. `conferirPedidos` soma os dois lados por caminhos diferentes. Rodamos em um banco recém-criado:

```bash
node migracao/copiar.ts loja.db
```

```text
{ copiados: 6000, estranhos: [] }
{
  antigo: { pedidos: 6000, centavos: 90398384 },
  novo: { pedidos: 6000, centavos: 90398384 },
  iguais: true
}
```

São R$ 903.983,84 dos dois lados. Uma soma de dinheiro encontra enganos que a contagem não vê, como um valor gravado em reais onde se esperavam centavos.

E se houver linhas estranhas? Este é um dos testes: estragamos um pedido com `st = 7` e outro com a data `3/2/15`. A cópia levou os outros, listou os dois, e a conferência respondeu `iguais: false`. **Quem decide o que eles são é uma pessoa**, olhando o caso.

> [!nao] Não conserte os dados em silêncio.
>
> Diante da data `3/2/15`, é tentador escrever um código que adivinhe “2015”. E se for 1915, o ano de edição do livro, digitado no campo errado? Um palpite gravado parece um fato. Anote, pergunte e corrija na origem, com o motivo escrito.

## Ainda falta contrair

Neste projeto, a loja nova ainda lê os livros da tabela `prod`. É de propósito: mudar pedidos e livros na mesma semana juntaria dois riscos. A próxima obra repete a receita para os livros: tabela nova, gravação nos dois lados, cópia, conferência e troca do adaptador `estante-do-antigo.ts` por outro. O [conceito de migrações sem parada](/conceitos/migracoes-sem-parada) mostra a remoção das colunas velhas.

> [!atencao] Dois lugares custam caro
>
> Durante a convivência, cada venda grava **em dois lugares**, e o banco ocupa mais espaço. É um custo pequeno, com um risco grande: ficar assim para sempre. Uma migração parada em 90% é pior do que não ter começado, porque agora há dois lugares para entender. Só chame de pronto depois de apagar.
