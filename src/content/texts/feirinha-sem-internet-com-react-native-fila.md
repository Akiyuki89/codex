> [!definicao]
>
> A [fila de ações pendentes](/conceitos/fila-de-acoes-pendentes-no-react-native) já é conhecida desta trilha. A versão de lá envia uma por vez e supõe que o aplicativo não morre no meio. Esta aguenta **três entregas ao mesmo tempo**, a tarefa em segundo plano junto com a tela e um encerramento em qualquer linha.

> [!analogia] As comandas espetadas no prego
>
> Na cozinha, cada pedido é uma comanda espetada no prego. O cozinheiro **tira** a comanda e prende no bolso: ninguém mais faz aquele prato. Terminou, joga fora. E se ele passar mal e for embora com ela no bolso? Por isso há uma regra: comanda que sumiu há **meia hora** é escrita de novo no prego. E a sobremesa da mesa 4 só sai depois do prato da mesa 4, mas não espera a mesa 5.

```animacao
comandas-no-prego-rn
```

## O banco

```ts src/infra/banco.ts
import type { SQLiteDatabase } from 'expo-sqlite';

const migracoes = [
  `CREATE TABLE encomendas (
     id TEXT PRIMARY KEY, revisao INTEGER NOT NULL, itens TEXT NOT NULL,
     situacao TEXT NOT NULL, feitaEm INTEGER NOT NULL
   );
   CREATE TABLE cartas (
     ordem INTEGER PRIMARY KEY AUTOINCREMENT, chave TEXT NOT NULL UNIQUE, tipo TEXT NOT NULL,
     encomendaId TEXT NOT NULL REFERENCES encomendas (id), itens TEXT NOT NULL,
     tentativas INTEGER NOT NULL DEFAULT 0, tentarEm INTEGER NOT NULL DEFAULT 0,
     presaAte INTEGER NOT NULL DEFAULT 0, dono TEXT
   );
   CREATE INDEX cartas_da_encomenda ON cartas (encomendaId, ordem);
   CREATE TABLE sacola (produtoId TEXT PRIMARY KEY, item TEXT NOT NULL);
   CREATE TABLE produtos (
     id TEXT PRIMARY KEY, nome TEXT NOT NULL, banca TEXT NOT NULL,
     centavos INTEGER NOT NULL, estoque INTEGER NOT NULL, texto TEXT NOT NULL, chave TEXT NOT NULL
   );
   CREATE UNIQUE INDEX produtos_na_ordem ON produtos (chave);
   CREATE TABLE marcas (nome TEXT PRIMARY KEY, valor INTEGER NOT NULL);`,
];

export type Banco = {
  db: SQLiteDatabase;
  escrever<T>(tarefa: () => Promise<T>): Promise<T>;
};

export async function prepararBanco(db: SQLiteDatabase): Promise<Banco> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const linha = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let v = linha?.user_version ?? 0; v < migracoes.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`${migracoes[v]}; PRAGMA user_version = ${v + 1}`);
    });
  }

  // A conexão é uma só. Duas transações ao mesmo tempo se misturariam: aqui elas fazem fila.
  let ultima: Promise<unknown> = Promise.resolve();
  function escrever<T>(tarefa: () => Promise<T>): Promise<T> {
    const vez = ultima.then(async () => {
      let resultado!: T;
      await db.withTransactionAsync(async () => {
        resultado = await tarefa();
      });
      return resultado;
    });
    ultima = vez.catch(() => {});
    return vez;
  }

  return { db, escrever };
}
```

A função `escrever` nasceu de um tropeço. O `withTransactionAsync` abre uma transação na conexão, e a conexão é **uma só**. Se a pessoa toca no “+” enquanto uma resposta está sendo gravada, as duas se misturam. Repetimos a cena em um teste:

```text Duas transações ao mesmo tempo, sem a fila de escrita
cannot start a transaction within a transaction
```

Esse é o caso feliz, porque avisa. O pior é uma gravação **solta** cair dentro da transação de outra, que depois é desfeita: ela some sem erro. Com a `ultima`, cada escrita espera a anterior terminar. O Expo oferece também o `withExclusiveTransactionAsync`, que usa outra conexão, mas ele não existe na web.

## O caderno

```ts src/infra/caderno-sqlite.ts
import type { Caderno, Carta, CartaNova } from '../aplicacao/portas';
import { type Encomenda, mudar } from '../dominio/encomenda';
import type { Banco } from './banco';

type Linha = Omit<Encomenda, 'itens' | 'situacao'> & { itens: string; situacao: string };
type LinhaDaCarta = Omit<Carta, 'itens'> & { itens: string };

const daLinha = (l: Linha): Encomenda => ({
  ...l,
  itens: JSON.parse(l.itens),
  situacao: JSON.parse(l.situacao),
});

export function cadernoNoSqlite({ db, escrever }: Banco): Caderno {
  const guardar = (e: Encomenda) =>
    db.runAsync(
      `INSERT INTO encomendas (id, revisao, itens, situacao, feitaEm) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET revisao = excluded.revisao, itens = excluded.itens, situacao = excluded.situacao`,
      e.id,
      e.revisao,
      JSON.stringify(e.itens),
      JSON.stringify(e.situacao),
      e.feitaEm,
    );

  const porNaFila = (c: CartaNova) =>
    db.runAsync(
      'INSERT INTO cartas (chave, tipo, encomendaId, itens) VALUES (?, ?, ?, ?)',
      c.chave,
      c.tipo,
      c.encomendaId,
      JSON.stringify(c.itens),
    );

  async function ler(id: string) {
    const linha = await db.getFirstAsync<Linha>('SELECT * FROM encomendas WHERE id = ?', id);
    if (!linha) throw new Error(`Encomenda ${id} não está no caderno`);
    return daLinha(linha);
  }

  return {
    async encomendas() {
      return (await db.getAllAsync<Linha>('SELECT * FROM encomendas ORDER BY feitaEm DESC')).map(daLinha);
    },

    abrir: (encomenda, carta) =>
      escrever(async () => {
        await guardar(encomenda);
        await porNaFila(carta);
        await db.runAsync('DELETE FROM sacola');
      }),

    mudar: (id, evento, carta) =>
      escrever(async () => {
        const antes = await ler(id);
        const depois = mudar(antes, evento);
        if (depois === antes) return;
        await guardar(depois);
        const nova = carta(depois);
        if (nova) await porNaFila(nova);
      }),

    // Um comando só, e por isso indivisível: escolher e prender não têm um “entre”.
    async pegarCarta(dono, agora, ate) {
      const linha = await escrever(() =>
        db.getFirstAsync<LinhaDaCarta>(
          `UPDATE cartas SET dono = ?, presaAte = ?, tentativas = tentativas + 1
           WHERE ordem = (
             SELECT c.ordem FROM cartas c
             WHERE c.tentarEm <= ? AND c.presaAte <= ?
               AND NOT EXISTS (SELECT 1 FROM cartas a WHERE a.encomendaId = c.encomendaId AND a.ordem < c.ordem)
             ORDER BY c.ordem LIMIT 1
           )
           RETURNING ordem, chave, tipo, encomendaId, itens, tentativas`,
          dono,
          ate,
          agora,
          agora,
        ),
      );
      return linha && { ...linha, itens: JSON.parse(linha.itens) };
    },

    concluir: (carta, dono, resposta) =>
      escrever(async () => {
        const { changes } = await db.runAsync(
          'DELETE FROM cartas WHERE ordem = ? AND dono = ?',
          carta.ordem,
          dono,
        );
        if (changes === 0) return false; // a validade venceu, e outro já cuidou dela
        await guardar(mudar(await ler(carta.encomendaId), resposta));
        return true;
      }),

    async devolver(carta, dono, tentarEm) {
      await escrever(() =>
        db.runAsync(
          'UPDATE cartas SET dono = NULL, presaAte = 0, tentarEm = ? WHERE ordem = ? AND dono = ?',
          tentarEm,
          carta.ordem,
          dono,
        ),
      );
    },

    async proximaHora() {
      const linha = await db.getFirstAsync<{ hora: number | null }>(
        'SELECT MIN(MAX(tentarEm, presaAte)) AS hora FROM cartas',
      );
      return linha?.hora ?? null;
    },
  };
}
```

### Pegar a carta emprestada

O `pegarCarta` é a linha mais importante do projeto. Ele escolhe e prende em **um comando só**, então dois carteiros nunca saem com a mesma carta. As condições, em português:

1. Já passou da hora de tentar (`tentarEm`).
2. Ninguém está com ela, ou o prazo venceu (`presaAte`).
3. Não há carta **mais antiga da mesma encomenda** esperando.

A terceira guarda a ordem: o cancelamento nunca passa na frente do pedido. E, como ela olha só aquela encomenda, uma carta travada **não segura as outras**.

### Devolver a resposta

O `concluir` apaga a carta e muda a encomenda na mesma transação. O `AND dono = ?` cuida de um caso raro: o carteiro lento, que perdeu o prazo, volta com uma resposta velha quando outro já resolveu. O `DELETE` não acha nada, e a resposta é ignorada.

## O carteiro

```ts src/aplicacao/carteiro.ts
import type { Avisos } from './avisos';
import type { Aparelho, Caderno, Servidor } from './portas';

/** Por quanto tempo uma carta fica escondida dos outros. Maior que o tempo limite de um pedido. */
export const VALIDADE = 30_000;

/** 2 s, 4 s, 8 s… até 5 min, com sorteio para a feira inteira não voltar no mesmo segundo. */
export const espera = (falhas: number, sorteio: number) =>
  Math.min(1000 * 2 ** falhas, 300_000) * (0.5 + sorteio / 2);

type Pecas = { caderno: Caderno; servidor: Servidor; aparelho: Aparelho; avisos: Avisos };

export function criarCarteiro({ caderno, servidor, aparelho, avisos }: Pecas, aoMesmoTempo = 3) {
  let andando: Promise<void> | null = null;
  let chamaramDeNovo = false;
  let semRede = false;
  let falhasSeguidas = 0;
  let desistirDeAcordar = () => {};

  async function percorrer() {
    const dono = aparelho.novoId();
    while (!semRede) {
      const agora = aparelho.agora();
      const carta = await caderno.pegarCarta(dono, agora, agora + VALIDADE);
      if (!carta) return;

      const entrega = await servidor.entregar(carta);
      if (entrega.tipo === 'respondeu') {
        falhasSeguidas = 0;
        if (await caderno.concluir(carta, dono, entrega.resposta)) avisos.avisar('encomendas');
      } else if (entrega.tipo === 'ocupado') {
        // O problema é desta carta. As outras encomendas seguem.
        const falta = entrega.esperarMs ?? espera(carta.tentativas, aparelho.sorteio());
        await caderno.devolver(carta, dono, aparelho.agora() + falta);
      } else {
        // A estrada fechou para todas. A carta volta sem castigo.
        semRede = true;
        await caderno.devolver(carta, dono, 0);
      }
    }
  }

  async function volta() {
    desistirDeAcordar();
    do {
      chamaramDeNovo = false;
      semRede = false;
      await Promise.all(Array.from({ length: aoMesmoTempo }, percorrer));
    } while (chamaramDeNovo && !semRede);

    const hora = await caderno.proximaHora();
    if (hora === null) return;
    if (semRede) falhasSeguidas += 1;
    const agora = aparelho.agora();
    const falta = semRede ? espera(falhasSeguidas, aparelho.sorteio()) : Math.max(hora - agora, 0);
    desistirDeAcordar = aparelho.despertar(falta, () => void passar());
  }

  /** Pode ser chamado a qualquer hora, por quem quiser. Só existe uma volta por vez. */
  function passar(): Promise<void> {
    if (andando) {
      chamaramDeNovo = true;
      return andando;
    }
    andando = volta().finally(() => {
      andando = null;
    });
    return andando;
  }

  return { passar };
}
```

São três respostas possíveis, e cada uma pede uma atitude:

| Entrega | O que significa | O que fazer |
| --- | --- | --- |
| `respondeu` | O servidor decidiu | Tirar a carta |
| `ocupado` | Erro 503 ou 429, só desta | Adiar **esta**, e seguir com as outras |
| `sem-rede` | A estrada fechou | Parar todos e tentar mais tarde |

Outros detalhes que custaram a aparecer:

- **`chamaramDeNovo`**: uma carta nova chegou quando a volta já estava acabando. Sem essa marca, ela esperaria o próximo motivo.
- **A espera cresce e é sorteada.** Quando a torre do bairro volta, trezentos celulares acordam juntos. O sorteio espalha.
- **`VALIDADE` é maior que o tempo limite do pedido**, 30 contra 15 segundos. Se fosse menor, a carta seria emprestada a outro com o primeiro ainda na rua.

## Quando ele passa

```ts src/infra/aparelho.ts
import NetInfo from '@react-native-community/netinfo';
import { randomUUID } from 'expo-crypto';
import { AppState } from 'react-native';
import type { Aparelho } from '../aplicacao/portas';

export const aparelho: Aparelho = {
  agora: () => Date.now(),
  novoId: () => randomUUID(),
  sorteio: () => Math.random(),
  despertar(ms, tarefa) {
    const alarme = setTimeout(tarefa, ms);
    return () => clearTimeout(alarme);
  },
};

/** Os momentos em que vale a pena tentar: a rede voltou, ou a pessoa voltou. */
export function quandoValerAPena(tentar: () => void) {
  const pararRede = NetInfo.addEventListener(({ isConnected }) => {
    if (isConnected) tentar();
  });
  const estado = AppState.addEventListener('change', (novo) => {
    if (novo === 'active') tentar();
  });
  return () => {
    pararRede();
    estado.remove();
  };
}
```

Além desses dois momentos, há a carta nova, o despertador da própria volta e a [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native).

O `isConnected` só diz que há Wi-Fi, e não que há internet, como explica [saber se há conexão](/conceitos/saber-se-ha-conexao-no-react-native). Por isso ele nunca **proíbe** uma tentativa. Só serve de motivo para uma.

## A morte no meio, provocada

O primeiro celular pega a carta e nunca mais responde. O segundo abre o **mesmo arquivo** de banco:

```ts testes/fila.test.ts
test('morreu com a carta na mão: ninguém pega antes da validade, e alguém pega depois', async () => {
  const feira = await abrirFeira();
  const arquivo = join(pasta, 'na-mao.db');
  const { aparelho, relogio } = aparelhoDeTeste();
  const mudo: Servidor = { entregar: () => new Promise(() => {}), novidades: () => new Promise(() => {}) };
  const celular = { arquivo, aparelho, servidor: mudo };

  const morto = await ligarCelular('', celular);
  await morto.sacola.somar(tomate, 1);
  await morto.encomendar.fechar();
  void morto.carteiro.passar();
  await new Promise((r) => setTimeout(r, 20));

  const mesmoCelular = { arquivo, aparelho };
  const vivo = await ligarCelular(feira.endereco, mesmoCelular);
  await vivo.carteiro.passar();
  expect(await vivo.situacoes()).toEqual(['na-fila']);
  expect(relogio.alarmes.at(-1)).toBe(VALIDADE); // o carteiro marcou a hora de voltar

  relogio.agora += VALIDADE;
  await vivo.carteiro.passar();
  expect(await vivo.situacoes()).toEqual(['confirmada']);
});
```

> [!nao] Marcar “enviando” com um booleano
>
> O aplicativo grava `enviando = 1`, e o sistema o encerra ali. Ninguém volta para pôr zero, e a encomenda fica **presa para sempre**. Um prazo se desfaz sozinho.

> [!atencao] “Uma vez só” não existe
>
> A carta pode ir duas vezes: a resposta se perde, ou o prazo vence com o pedido ainda na rua. A fila garante **pelo menos uma**. Quem transforma isso em “uma só” é o servidor, com a chave, no [próximo artigo](/conceitos/feirinha-sem-internet-com-react-native-conflitos).
