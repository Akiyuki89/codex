> [!definicao]
>
> O **WatermelonDB** é um banco para React Native feito **sobre o SQLite**. Você trabalha com **modelos**, objetos que representam linhas, e a tela **observa** esses objetos: mudou a linha, a tela se refaz.

> [!analogia] O bibliotecário que busca só o pedido
>
> Há bibliotecas em que você entra e carrega uma pilha para a mesa, por garantia. Em outra, há um **bibliotecário**: você pede três livros, ele traz **três**. O resto continua nas estantes. E, se chega uma edição nova do que está na sua mesa, ele vem **trocar**, sem você perguntar. O banco grande não pesa, porque quase tudo fica na estante.

```animacao
bibliotecario-rn
```

## De onde ele veio

A Nozbe tinha um aplicativo de tarefas com dezenas de milhares de registros. Carregar tudo na memória, ao abrir, levava segundos. O WatermelonDB nasceu com a regra de só trazer uma linha quando alguém a pede.

Hoje o [`expo-sqlite`](/conceitos/sqlite-no-expo) com o [Drizzle](/conceitos/drizzle-com-sqlite-no-react-native) também faz isso e também avisa a tela. O que o WatermelonDB ainda tem de próprio é a **sincronização**: ele marca cada linha criada, mudada ou apagada, e sabe conversar com um servidor.

## Tabelas e modelos

```ts src/banco/esquema.ts
import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const esquema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'barracas',
      columns: [{ name: 'nome', type: 'string' }],
    }),
    tableSchema({
      name: 'produtos',
      columns: [
        { name: 'nome', type: 'string' },
        { name: 'preco', type: 'number' },
        { name: 'barraca_id', type: 'string', isIndexed: true },
      ],
    }),
  ],
});
```

```ts src/banco/modelos.ts
import { Model, type Query } from '@nozbe/watermelondb';
import { children, field, text, writer } from '@nozbe/watermelondb/decorators';

export class Produto extends Model {
  static override table = 'produtos';
  static override associations = { barracas: { type: 'belongs_to' as const, key: 'barraca_id' } };

  @text('nome') nome!: string;
  @field('preco') preco!: number;
  @field('barraca_id') barracaId!: string;

  @writer async mudarPreco(preco: number) {
    await this.update((produto) => {
      produto.preco = preco;
    });
  }
}

export class Barraca extends Model {
  static override table = 'barracas';
  static override associations = { produtos: { type: 'has_many' as const, foreignKey: 'barraca_id' } };

  @text('nome') nome!: string;
  @children('produtos') produtos!: Query<Produto>;
}
```

O `@field` liga uma propriedade a uma coluna. O **`@writer`** marca uma gravação: elas entram em fila, uma de cada vez, e mudar um valor fora de uma dá erro.

Os `@` são **decorators**, no formato antigo. No Expo, o Babel já os entende. No TypeScript, ligue `"experimentalDecorators": true` no `tsconfig.json`.

## A tela que observa

```tsx lista-de-produtos.tsx
import { withObservables } from '@nozbe/watermelondb/react';
import { Pressable, Text, View } from 'react-native';
import type { Barraca, Produto } from '@/banco/modelos';

function Linha({ produto }: { produto: Produto }) {
  return (
    <Pressable role="button" onPress={() => void produto.mudarPreco(produto.preco + 50)}>
      <Text>
        {produto.nome}: {produto.preco}
      </Text>
    </Pressable>
  );
}

const LinhaViva = withObservables(['produto'], ({ produto }: { produto: Produto }) => ({
  produto: produto.observe(),
}))(Linha);

function Lista({ produtos }: { produtos: Produto[] }) {
  return (
    <View>
      {produtos.map((produto) => (
        <LinhaViva key={produto.id} produto={produto} />
      ))}
    </View>
  );
}

export const ListaDeProdutos = withObservables(['barraca'], ({ barraca }: { barraca: Barraca }) => ({
  produtos: barraca.produtos.observe(),
}))(Lista);
```

Mudou o preço do tomate? Só **a linha do tomate** renderiza. A lista só se refaz quando um produto entra ou sai. É o comportamento que a gente monta à mão em outros bancos, pronto.

## Ligar ao SQLite

```ts src/banco/index.ts
import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { esquema } from '@/banco/esquema';
import { Barraca, Produto } from '@/banco/modelos';

const adaptador = new SQLiteAdapter({ dbName: 'feirinha', schema: esquema, jsi: true });

export const banco = new Database({ adapter: adaptador, modelClasses: [Barraca, Produto] });
```

Ele tem código nativo. No Expo, pede um [development build](/conceitos/expo-go-e-development-build) e um plugin de configuração da comunidade.

## Sincronizar

```ts src/banco/sincronizar.ts
import type { Database } from '@nozbe/watermelondb';
import { synchronize, type SyncPullResult } from '@nozbe/watermelondb/sync';

export const sincronizar = (banco: Database, api: string) =>
  synchronize({
    database: banco,
    pullChanges: async ({ lastPulledAt }) => {
      const resposta = await fetch(`${api}/sync?desde=${lastPulledAt ?? 0}`);
      if (!resposta.ok) throw new Error(`Resposta ${resposta.status}`);
      return (await resposta.json()) as SyncPullResult;
    },
    pushChanges: async ({ changes, lastPulledAt }) => {
      const resposta = await fetch(`${api}/sync?desde=${lastPulledAt}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });
      if (!resposta.ok) throw new Error(`Resposta ${resposta.status}`);
    },
  });
```

Primeiro ele **traz** o que mudou, junta com o que está aqui e só então **leva** as suas mudanças. Se um campo mudou dos dois lados, vence o do aparelho. O servidor precisa falar esse formato: `{ created, updated, deleted }` por tabela, mais um `timestamp`. Essa parte é sua, e é a mais trabalhosa.

## Escolher hoje

| | `expo-sqlite` + Drizzle | WatermelonDB |
| --- | --- | --- |
| Expo Go | Sim | Não |
| Consulta | SQL inteiro | A linguagem dele, com escapes para SQL |
| Tela que se atualiza | Por tabela | Por **linha** |
| Sincronização | Você faz | Metade pronta |
| Manutenção | Junto com o Expo | Última versão estável de abril de 2025 |

> [!sim] Dezenas de milhares de registros, muito editados, com sincronização
>
> É o caso para o qual ele foi feito.

> [!nao] Projeto novo e sem esse volume
>
> Comece pelo SQLite do Expo. É uma dependência que anda com o SDK.

> [!atencao] Monte antes de decidir
>
> Uma biblioteca nativa parada há mais de um ano pode não compilar com o React Native de hoje. Antes de escrever trinta modelos, crie um projeto vazio com o **seu** SDK, instale, faça o build para iPhone e Android e abra. É uma tarde de trabalho que evita um mês.
