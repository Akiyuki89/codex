> [!definicao]
>
> Um aplicativo **offline primeiro** usa **o próprio aparelho** como fonte da tela. A internet é um carteiro que passa quando pode, traz novidades e leva o que mudou. Sem ela, tudo continua abrindo.

> [!analogia] A caderneta do vendedor viajante
>
> Antes do celular, o vendedor saía com uma **caderneta**: preços, clientes, pedidos. Na roça, sem telefone, ele consultava e anotava ali. À noite, no hotel, ligava para a matriz: passava os pedidos e copiava os preços novos. Ele nunca respondeu a um cliente “não posso, estou sem linha”. E a caderneta tinha **a data** da última ligação no alto.

```animacao
caderneta-do-vendedor-rn
```

## Inverter a seta

A diferença está em **quem a tela pergunta**:

| | Rede primeiro | Aparelho primeiro |
| --- | --- | --- |
| A tela lê | Do servidor | Do banco local |
| Sem internet | Erro, ou o que sobrou no cache | Igual |
| A resposta da rede | Vai para a tela | Vai para o banco, e a tela percebe |
| Gravar | Espera o servidor | Grava aqui e [entra na fila](/conceitos/fila-de-acoes-pendentes-no-react-native) |
| Trabalho para fazer | Menos | Bem mais |

## Dois degraus

Nem todo aplicativo precisa subir a escada inteira. Escolha o degrau.

### Degrau 1: lembrar do que já viu

Se você usa o [TanStack Query](/conceitos/tanstack-query-no-react-native), guarde o cache dele no aparelho. Quem abre sem rede vê a feira de ontem, e não uma tela vazia:

```bash
npm install @tanstack/react-query-persist-client @tanstack/query-async-storage-persister
```

```tsx src/app/_layout.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';

const DIA = 24 * 60 * 60 * 1000;

const cliente = new QueryClient({ defaultOptions: { queries: { gcTime: 7 * DIA } } });
const guardador = createAsyncStoragePersister({ storage: AsyncStorage, key: 'feira' });

export default function Raiz() {
  return (
    <PersistQueryClientProvider
      client={cliente}
      persistOptions={{
        persister: guardador,
        maxAge: 7 * DIA,
        buster: 'v1',
        dehydrateOptions: {
          shouldDehydrateQuery: (busca) => busca.state.status === 'success' && busca.meta?.privado !== true,
        },
      }}>
      <Stack />
    </PersistQueryClientProvider>
  );
}
```

- **`gcTime`** precisa ser pelo menos igual ao `maxAge`. Com os 5 minutos do padrão, o dado é jogado fora antes de ser aproveitado.
- **`buster`** é a etiqueta do formato. Mudou o formato dos dados em uma versão nova? Troque para `v2`, e o guardado antigo é ignorado.
- **`shouldDehydrateQuery`** deixa de fora o que não pode ficar em um arquivo sem cifra.

Para um catálogo, uma agenda ou notícias, isto basta.

### Degrau 2: trabalhar sem rede

A Dona Cida cadastra produtos no sítio, sem sinal. Aqui o banco local vira **a verdade da tela**. Uma camada, o **repositório**, esconde a rede:

```ts src/repositorio.ts
import type { SQLiteDatabase } from 'expo-sqlite';

export type Produto = { id: string; nome: string; preco: number; mudouEm: number };
type Pacote = { produtos: Produto[]; apagados: string[]; marca: string };
type Buscar = (desde: string | null) => Promise<Pacote>;

export const criarTabelas = `
  CREATE TABLE IF NOT EXISTS produtos (id TEXT PRIMARY KEY, nome TEXT, preco INTEGER, mudouEm INTEGER);
  CREATE TABLE IF NOT EXISTS marcas (nome TEXT PRIMARY KEY, valor TEXT, quando INTEGER);
`;

export function criarRepositorio(db: SQLiteDatabase, buscar: Buscar) {
  return {
    listar: () => db.getAllAsync<Produto>('SELECT * FROM produtos ORDER BY nome'),

    ultimaVez: async () =>
      (await db.getFirstAsync<{ quando: number }>("SELECT quando FROM marcas WHERE nome = 'produtos'"))?.quando ?? null,

    async atualizar(agora = Date.now()) {
      const anterior = await db.getFirstAsync<{ valor: string }>("SELECT valor FROM marcas WHERE nome = 'produtos'");
      const { produtos, apagados, marca } = await buscar(anterior?.valor ?? null);

      await db.withTransactionAsync(async () => {
        for (const { id, nome, preco, mudouEm } of produtos) {
          await db.runAsync('INSERT OR REPLACE INTO produtos VALUES (?, ?, ?, ?)', id, nome, preco, mudouEm);
        }
        for (const id of apagados) await db.runAsync('DELETE FROM produtos WHERE id = ?', id);
        await db.runAsync("INSERT OR REPLACE INTO marcas VALUES ('produtos', ?, ?)", marca, agora);
      });
    },
  };
}
```

- **`listar`** nunca toca na rede. É instantâneo, no avião ou no 5G.
- **`atualizar`** pede só **o que mudou** desde a última marca. A primeira vez traz tudo; as outras, meia dúzia de linhas.
- A **marca** vem do servidor, e é só um texto para você. Usar o relógio do celular perde mudanças, porque ele pode estar adiantado.
- Os dados e a marca entram na **mesma transação**. Se a marca fosse gravada antes e o aplicativo fechasse, aquelas mudanças nunca chegariam.
- **`apagados`** precisa vir na resposta. Sem ele, um produto excluído no servidor fica aqui para sempre.

Quando chamar o `atualizar`? Ao abrir, ao voltar do segundo plano, quando a rede volta, ao puxar a lista e, com sorte, em uma [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native).

## A data no alto da caderneta

Um dado velho é útil **se** a pessoa souber que é velho:

```tsx de-quando.tsx
import { Text } from 'react-native';

export function frase(quando: number | null, agora: number) {
  if (quando === null) return 'Ainda não sincronizado neste aparelho.';
  const minutos = Math.floor((agora - quando) / 60_000);
  if (minutos < 1) return 'Atualizado agora.';
  if (minutos < 60) return `Atualizado há ${minutos} min.`;
  if (minutos < 24 * 60) return `Atualizado há ${Math.floor(minutos / 60)} h.`;
  return `Atualizado há ${Math.floor(minutos / 1440)} dias. Os preços podem ter mudado.`;
}

export function DeQuando({ quando, agora }: { quando: number | null; agora: number }) {
  return <Text style={{ color: '#666' }}>{frase(quando, agora)}</Text>;
}
```

## Vale o preço?

> [!sim] Usado longe da rede
>
> Entregador, técnico de campo, enfermeira em visita, vendedor.

> [!sim] Notas, tarefas, hábitos
>
> A pessoa espera anotar em qualquer lugar.

> [!nao] O dado só vale se for de agora
>
> Saldo, ingresso, corrida. Mostre o último com a data, e exija rede para **agir**.

> [!nao] O degrau 2 “por garantia”
>
> Ele traz conflito, fila e migração. Comece pelo degrau 1 e suba quando houver motivo.

> [!atencao] O primeiro uso no avião
>
> A pessoa instala, embarca e abre pela primeira vez. Não há caderneta nenhuma. É o único caso em que o aplicativo **precisa** dizer “conecte-se uma vez para começar”. Desenhe essa tela, porque ela aparece mais do que parece.
