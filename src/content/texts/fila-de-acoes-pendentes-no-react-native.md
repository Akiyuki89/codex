> [!definicao]
>
> A **fila de ações pendentes** é uma lista, gravada no aparelho, do que a pessoa **fez** e o servidor ainda não sabe. Quando há rede, o aplicativo envia uma por uma, em ordem. O nome técnico é *outbox*, “caixa de saída”.

> [!analogia] A caixa de correio da esquina
>
> Você escreve a carta e a põe na caixa. A sua parte **acabou**: pode ir embora, chover, faltar luz. O carteiro passa quando pode, pega as cartas e leva **na ordem**. Se a estrada está fechada, ele volta amanhã, e as cartas continuam lá. Se o endereço não existe, a carta **volta para você** com um carimbo, e não trava as outras.

```animacao
caixa-de-correio-rn
```

## Pôr na caixa

O truque está em gravar **duas coisas de uma vez**: a mudança que a tela vai mostrar e a carta que vai para o servidor.

```ts src/fila.ts
import type { SQLiteDatabase } from 'expo-sqlite';

export type Acao = { chave: string; tipo: string; dados: string; tentativas: number };

export const criarFila = `
  CREATE TABLE IF NOT EXISTS fila (
    ordem      INTEGER PRIMARY KEY AUTOINCREMENT,
    chave      TEXT NOT NULL UNIQUE,
    tipo       TEXT NOT NULL,
    dados      TEXT NOT NULL,
    tentativas INTEGER NOT NULL DEFAULT 0,
    recusa     TEXT
  );
`;

export async function porNaFila(db: SQLiteDatabase, chave: string, tipo: string, dados: unknown) {
  await db.runAsync('INSERT INTO fila (chave, tipo, dados) VALUES (?, ?, ?)', chave, tipo, JSON.stringify(dados));
}
```

```ts src/mudar-preco.ts
import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import { porNaFila } from '@/fila';

export async function mudarPreco(db: SQLiteDatabase, id: string, preco: number) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE produtos SET preco = ? WHERE id = ?', preco, id);
    await porNaFila(db, Crypto.randomUUID(), 'mudar-preco', { id, preco });
  });
}
```

Se fossem duas gravações soltas e o aplicativo fechasse no meio, a tela mostraria um preço que o servidor **nunca** saberia. Na transação, ou vão as duas, ou nenhuma.

A `chave` nasce aqui, junto com a ação. Ela vai no pedido como [chave de idempotência](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native).

## O carteiro

```ts src/carteiro.ts
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Acao } from '@/fila';

export type Resultado = 'aceita' | 'tentar-depois' | { recusada: string };
type Enviar = (acao: Acao) => Promise<Resultado>;

let andando: Promise<void> | null = null;

export function esvaziar(db: SQLiteDatabase, enviar: Enviar) {
  andando ??= percorrer(db, enviar).finally(() => {
    andando = null;
  });
  return andando;
}

async function percorrer(db: SQLiteDatabase, enviar: Enviar) {
  while (true) {
    const acao = await db.getFirstAsync<Acao & { ordem: number }>(
      'SELECT * FROM fila WHERE recusa IS NULL ORDER BY ordem LIMIT 1',
    );
    if (!acao) return;

    const resultado = await enviar(acao).catch(() => 'tentar-depois' as const);

    if (resultado === 'aceita') {
      await db.runAsync('DELETE FROM fila WHERE ordem = ?', acao.ordem);
    } else if (resultado === 'tentar-depois') {
      await db.runAsync('UPDATE fila SET tentativas = tentativas + 1 WHERE ordem = ?', acao.ordem);
      return;
    } else {
      await db.runAsync('UPDATE fila SET recusa = ? WHERE ordem = ?', resultado.recusada, acao.ordem);
    }
  }
}
```

São três destinos para cada carta:

| O servidor disse | Resultado | A fila |
| --- | --- | --- |
| 2xx | `aceita` | Apaga e segue |
| Sem rede, 408, 429, 5xx | `tentar-depois` | **Para.** A estrada fechou para todas |
| 400, 403, 409, 422 | `recusada` | Carimba e segue com as outras |

- **A ordem importa.** “Criar o produto” antes de “mudar o preço dele”. Por isso a fila para na primeira falha de rede, em vez de pular.
- **Um carteiro só.** A rede voltou, a pessoa abriu o aplicativo e puxou a lista, tudo no mesmo segundo. A variável `andando` faz as três chamadas dividirem a mesma volta.
- **A recusada não trava.** Sem o carimbo, uma ação impossível ficaria na frente para sempre, e nada mais sairia.

A sequência que o teste viu, com três ações e a rede caindo na segunda:

```text O que saiu
volta 1:  criar ✓   mudar-preco (sem rede)          ficam 2
volta 2:  mudar-preco ✓   apagar (recusada: 409)    fica 1, com carimbo
```

## Quando ele passa

```ts src/ligar-carteiro.ts
import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';

export function ligarCarteiro(passar: () => void) {
  const rede = NetInfo.addEventListener(({ isInternetReachable }) => {
    if (isInternetReachable !== false) passar();
  });
  const volta = AppState.addEventListener('change', (estado) => {
    if (estado === 'active') passar();
  });

  return () => {
    rede();
    volta.remove();
  };
}
```

E logo depois de pôr uma carta nova. Com rede, ela sai em seguida, e ninguém nota que havia uma fila.

## O que a pessoa precisa ver

> [!sim] Um “pendente” discreto ao lado do item
>
> Um relógio pequeno. Some quando o servidor aceita.

> [!sim] A recusa, com uma saída
>
> “O preço do tomate não foi aceito: a barraca está fechada. Corrigir ou descartar?”

> [!nao] “Salvo!” quando só está no aparelho
>
> Diga “será enviado quando houver internet”. A pessoa pode trocar de celular hoje.

> [!nao] Sair da conta com a fila cheia
>
> As cartas do Beto seriam enviadas como se fossem da Ana. Avise, envie ou descarte antes.

## Resumir antes de enviar

A Dona Cida mudou o preço do tomate seis vezes no sítio. São seis cartas, e só a última importa. Para ações do tipo “o valor agora é X”, apague a anterior **do mesmo produto** ao pôr a nova. Para “some 1” ou “registrar venda”, não: cada uma conta.

> [!atencao] A resposta que se perdeu
>
> O servidor aceitou, e a rede caiu antes do “ok”. O carteiro só viu uma falha e vai **levar a mesma carta outra vez**. É inevitável. Por isso o servidor precisa guardar a `chave` e responder “esta eu já recebi”. Uma fila sem essa conferência no servidor cria pedidos em dobro.
