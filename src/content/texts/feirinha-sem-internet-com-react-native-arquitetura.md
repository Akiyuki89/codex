> [!definicao]
>
> **Arquitetura limpa** é organizar o código para que a regra do negócio não dependa de ferramenta. Neste projeto isso tem um motivo prático: a parte mais perigosa, a fila, precisa ser testada **centenas de vezes**, com rede ruim e aplicativo morto. Em um celular, cada uma dessas vezes pede alguém desligando a rede no instante certo.

> [!analogia] O pêssego e o caroço
>
> Um pêssego tem casca, polpa e **caroço**. A casca toma sol e batida. A polpa muda conforme o ano. O caroço fica no meio, duro, e é dele que nasce outra árvore. Repare na direção: a polpa cresce **em volta** do caroço, e ele não sabe a cor da casca. Troque o SQLite, troque a tela: o caroço é o mesmo.

```animacao
caroco-do-pessego-rn
```

## Quem conhece quem

| Camada | Pergunta que responde | Pode conhecer |
| --- | --- | --- |
| `dominio` | O que é uma encomenda? O que fazer se faltar? | Ninguém |
| `aplicacao` | Em que ordem as coisas acontecem? | O domínio |
| `infra` | Com que banco e com que rede? | As duas de cima |
| `ui` | Como a pessoa vê e toca? | O domínio e a aplicação |

As ideias estão em [a regra da dependência](/conceitos/a-regra-da-dependencia-no-react-native). Aqui vai o que muda quando o projeto é grande.

## As portas

```ts src/aplicacao/portas.ts
import type { Centavos } from '../dominio/dinheiro';
import type { Encomenda, Evento, Item, Mudanca } from '../dominio/encomenda';

export type Produto = { id: string; nome: string; banca: string; centavos: Centavos; estoque: number };
export type Novidades = { produtos: Produto[]; marca: number; temMais: boolean };

export type Carta = {
  ordem: number;
  /** A mesma em toda tentativa. É por ela que o servidor reconhece uma carta repetida. */
  chave: string;
  tipo: 'fazer' | 'cancelar';
  encomendaId: string;
  itens: Item[];
  tentativas: number;
};
export type CartaNova = Pick<Carta, 'chave' | 'tipo' | 'encomendaId' | 'itens'>;

export type Resposta =
  | { tipo: 'confirmou' | 'propos'; itens: Item[]; mudancas: Mudanca[] }
  | { tipo: 'recusou'; motivo: string }
  | { tipo: 'cancelou' };

export type Entrega =
  { tipo: 'respondeu'; resposta: Resposta } | { tipo: 'sem-rede' } | { tipo: 'ocupado'; esperarMs?: number };

export interface Caderno {
  encomendas(): Promise<Encomenda[]>;
  /** Grava a encomenda, põe a carta na fila e esvazia a sacola: as três ou nenhuma. */
  abrir(encomenda: Encomenda, carta: CartaNova): Promise<void>;
  /** Lê, aplica o evento e grava, sem deixar ninguém mexer no meio. */
  mudar(id: string, evento: Evento, carta: (depois: Encomenda) => CartaNova | null): Promise<void>;

  /** Entrega uma carta a `dono` e a esconde dos outros até `ate`. */
  pegarCarta(dono: string, agora: number, ate: number): Promise<Carta | null>;
  /** Tira a carta e aplica a resposta. Só vale se a carta ainda for de `dono`. */
  concluir(carta: Carta, dono: string, resposta: Resposta): Promise<boolean>;
  devolver(carta: Carta, dono: string, tentarEm: number): Promise<void>;
  proximaHora(): Promise<number | null>;
}

export interface Catalogo {
  pagina(
    busca: string,
    depoisDe: string,
    quantos: number,
  ): Promise<{ produtos: Produto[]; fim: string | null }>;
  marca(): Promise<number>;
  aplicar(novidades: Novidades): Promise<void>;
}

export interface SacolaGuardada {
  ler(): Promise<Item[]>;
  guardar(item: Item): Promise<void>;
  tirar(produtoId: string): Promise<void>;
}

export interface Servidor {
  entregar(carta: Carta): Promise<Entrega>;
  novidades(desde: number): Promise<Novidades>;
}

export interface Aparelho {
  agora(): number;
  novoId(): string;
  sorteio(): number;
  /** Chama `tarefa` daqui a `ms`. Devolve como desistir. */
  despertar(ms: number, tarefa: () => void): () => void;
}
```

Uma porta boa promete **comportamento**, e não só tipos. Leia os comentários do `Caderno`: “as três ou nenhuma”, “sem deixar ninguém mexer no meio”, “só vale se a carta ainda for de `dono`”. Quem trocar o SQLite por outro banco precisa cumprir essas frases.

O `Aparelho` parece exagero: uma porta para o relógio? É ela que deixa o teste **adiantar trinta segundos** sem esperar trinta segundos.

## Uma fatia inteira: a sacola

Veja a mesma coisa passando pelas camadas. Na aplicação, o comportamento:

```ts src/aplicacao/sacola.ts
import type { Combinado, Item } from '../dominio/encomenda';
import type { Avisos } from './avisos';
import type { Produto, SacolaGuardada } from './portas';

/** A sacola responde da memória, na hora, e grava no aparelho em seguida. */
export async function abrirSacola(guardada: SacolaGuardada, avisos: Avisos) {
  let itens = await guardada.ler();

  function trocar(novos: Item[], gravar: () => Promise<void>) {
    itens = novos;
    avisos.avisar('sacola');
    return gravar();
  }

  return {
    itens: () => itens,
    quantos: (produtoId: string) => itens.find((item) => item.produtoId === produtoId)?.quantidade ?? 0,

    somar(produto: Pick<Produto, 'id' | 'nome' | 'centavos'>, quanto: 1 | -1) {
      const antes = itens.find((item) => item.produtoId === produto.id);
      const quantidade = (antes?.quantidade ?? 0) + quanto;
      const outros = itens.filter((item) => item !== antes);
      if (quantidade <= 0) return trocar(outros, () => guardada.tirar(produto.id));

      const item: Item = {
        produtoId: produto.id,
        nome: produto.nome,
        centavos: produto.centavos,
        quantidade,
        combinado: antes?.combinado ?? 'me-pergunte',
      };
      const novos = antes ? itens.map((atual) => (atual === antes ? item : atual)) : [...itens, item];
      return trocar(novos, () => guardada.guardar(item));
    },

    combinar(produtoId: string, combinado: Combinado) {
      const antes = itens.find((item) => item.produtoId === produtoId);
      if (!antes) return Promise.resolve();
      const item = { ...antes, combinado };
      return trocar(
        itens.map((atual) => (atual === antes ? item : atual)),
        () => guardada.guardar(item),
      );
    },

    /** Tira tudo da memória de uma vez: um segundo toque em “Fechar” já acha a sacola sem nada. */
    retirar() {
      const levados = itens;
      itens = [];
      avisos.avisar('sacola');
      return levados;
    },

    /** A gravação falhou: o que saiu volta. No banco, nada chegou a mudar. */
    devolver(levados: Item[]) {
      itens = [...levados, ...itens];
      avisos.avisar('sacola');
    },
  };
}

export type Sacola = Awaited<ReturnType<typeof abrirSacola>>;
```

Na infra, onde ela dorme:

```ts src/infra/sacola-sqlite.ts
import type { SacolaGuardada } from '../aplicacao/portas';
import type { Banco } from './banco';

export function sacolaNoSqlite({ db, escrever }: Banco): SacolaGuardada {
  return {
    async ler() {
      return (await db.getAllAsync<{ item: string }>('SELECT item FROM sacola ORDER BY rowid')).map((l) =>
        JSON.parse(l.item),
      );
    },
    async guardar(item) {
      await escrever(() =>
        db.runAsync(
          'INSERT INTO sacola VALUES (?, ?) ON CONFLICT (produtoId) DO UPDATE SET item = excluded.item',
          item.produtoId,
          JSON.stringify(item),
        ),
      );
    },
    async tirar(produtoId) {
      await escrever(() => db.runAsync('DELETE FROM sacola WHERE produtoId = ?', produtoId));
    },
  };
}
```

O toque no “+” **não espera** o banco. A memória muda, a tela é avisada, e a gravação vai atrás.

O `retirar` esconde uma armadilha. A ideia óbvia é esvaziar a sacola **depois** de gravar a encomenda. Mas gravar demora um instante, e dois toques rápidos em “Fechar” criariam duas encomendas iguais. Tirando tudo antes, o segundo toque já encontra a sacola sem nada.

## Quem avisa a tela

```ts src/aplicacao/avisos.ts
export type Assunto = 'encomendas' | 'catalogo' | 'sacola' | 'rede';

/** Quem grava avisa o assunto. Quem mostra escuta só o assunto que lhe interessa. */
export function criarAvisos() {
  const ouvintes = new Map<Assunto, Set<() => void>>();

  return {
    avisar(assunto: Assunto) {
      ouvintes.get(assunto)?.forEach((ouvinte) => ouvinte());
    },
    ouvir(assunto: Assunto, ouvinte: () => void) {
      const grupo = ouvintes.get(assunto) ?? new Set();
      ouvintes.set(assunto, grupo.add(ouvinte));
      return () => void grupo.delete(ouvinte);
    },
  };
}

export type Avisos = ReturnType<typeof criarAvisos>;
```

São quatro assuntos. Quem grava avisa, e quem mostra escuta só o seu. A ponte com o React fica do lado da tela:

```tsx src/ui/servicos.tsx
import { createContext, type ReactNode, use, useEffect, useState, useSyncExternalStore } from 'react';
import type { Assunto } from '@/aplicacao/avisos';
import type { Servicos } from '@/montagem';

const Contexto = createContext<Servicos | null>(null);

export function ProvedorDeServicos({ servicos, children }: { servicos: Servicos; children: ReactNode }) {
  return <Contexto value={servicos}>{children}</Contexto>;
}

export function useServicos() {
  const servicos = use(Contexto);
  if (!servicos) throw new Error('Falta o ProvedorDeServicos em volta desta tela.');
  return servicos;
}

/** Lê do aparelho e lê de novo quando alguém avisa o assunto. A última pergunta feita é a que vale. */
export function useConsulta<T>(assunto: Assunto, buscar: () => Promise<T>): T | undefined {
  const { avisos } = useServicos();
  const [valor, setValor] = useState<T>();

  useEffect(() => {
    let ultima = 0;
    const ler = async () => {
      const minha = ++ultima;
      const lido = await buscar();
      if (minha === ultima) setValor(() => lido);
    };
    void ler();
    const parar = avisos.ouvir(assunto, () => void ler());
    return () => {
      ultima = -1;
      parar();
    };
  }, [assunto, avisos, buscar]);

  return valor;
}

/** A linha só desenha de novo se o número DELA mudar. */
export function useQuantos(produtoId: string) {
  const { avisos, sacola } = useServicos();
  return useSyncExternalStore(
    (ouvinte) => avisos.ouvir('sacola', ouvinte),
    () => sacola.quantos(produtoId),
  );
}

export function useItens() {
  const { avisos, sacola } = useServicos();
  return useSyncExternalStore((ouvinte) => avisos.ouvir('sacola', ouvinte), sacola.itens);
}
```

- **`useConsulta`** lê do banco e lê de novo a cada aviso. O contador `ultima` resolve uma corrida: se a primeira leitura demorar mais que a segunda, a resposta velha é descartada.
- **`useQuantos`** devolve um número. O React compara com o anterior e só redesenha a linha cujo número mudou.

## A montagem

```ts src/montagem.ts
import { openDatabaseAsync } from 'expo-sqlite';
import { criarAtualizador } from './aplicacao/atualizar-catalogo';
import { criarAvisos } from './aplicacao/avisos';
import { criarCarteiro } from './aplicacao/carteiro';
import { criarEncomendar } from './aplicacao/encomendar';
import { abrirSacola } from './aplicacao/sacola';
import { aparelho, quandoValerAPena } from './infra/aparelho';
import { prepararBanco } from './infra/banco';
import { cadernoNoSqlite } from './infra/caderno-sqlite';
import { catalogoNoSqlite } from './infra/catalogo-sqlite';
import { sacolaNoSqlite } from './infra/sacola-sqlite';
import { servidorHttp } from './infra/servidor-http';

async function montar(endereco: string) {
  const banco = await prepararBanco(await openDatabaseAsync('feirinha.db'));
  const servidor = servidorHttp(endereco);
  const caderno = cadernoNoSqlite(banco);
  const catalogo = catalogoNoSqlite(banco);
  const avisos = criarAvisos();
  const sacola = await abrirSacola(sacolaNoSqlite(banco), avisos);

  const carteiro = criarCarteiro({ caderno, servidor, aparelho, avisos });
  const atualizarCatalogo = criarAtualizador(catalogo, servidor, avisos);
  const encomendar = criarEncomendar({
    caderno,
    sacola,
    aparelho,
    avisos,
    haCartaNova: () => void sincronizar(),
  });

  // Primeiro entrega, depois busca: assim o estoque que chega já conta a nossa encomenda.
  async function sincronizar() {
    await carteiro.passar();
    return atualizarCatalogo();
  }

  return { avisos, sacola, encomendar, catalogo, sincronizar };
}

export type Servicos = Awaited<ReturnType<typeof montar>>;

let prontos: Promise<Servicos> | undefined;

/** A tela e a tarefa em segundo plano chamam a mesma função e recebem as mesmas peças. */
export const iniciar = () => (prontos ??= montar(process.env.EXPO_PUBLIC_API ?? 'http://127.0.0.1:30480'));

export { quandoValerAPena };
```

Só este arquivo escolhe as peças de verdade. Ele também guarda uma decisão que não é de ninguém em especial: **primeiro entregar, depois buscar**. Na ordem contrária, a tela mostraria por alguns segundos um estoque que não conta a nossa própria encomenda.

O `iniciar` guarda a promessa. Se a tela e a tarefa em segundo plano chamarem juntas, as duas recebem as mesmas peças, com uma fila de escrita só.

## A regra vigiada

O [ESLint](/conceitos/regras-de-importacao-com-eslint-no-react-native) recusa a importação errada. Escrevemos duas, de propósito:

```text npm run lint (trecho)
src/dominio/ruim.ts
  1:1   error  'react-native' import is restricted from being used by a pattern. Aqui só entra TypeScript puro
  2:33  error  Unexpected path "../infra/caderno-sqlite" imported in restricted zone.
               O domínio não conhece ninguém. Receba o valor como argumento
```

A configuração inteira está no [último artigo](/conceitos/feirinha-sem-internet-com-react-native-testes-e-entrega).

> [!nao] Uma porta para cada tabela
>
> `EncomendasRepository`, `CartasRepository`, `SacolaRepository`, cada um com `insert` e `update`. Aí a promessa “as três ou nenhuma” não tem onde morar, e alguém grava duas. Desenhe a porta pela **ação**, e não pela tabela.

> [!atencao] Isto tem preço
>
> São dezoito arquivos antes da primeira tela. Para um catálogo que só lê da rede, uma pasta e o [TanStack Query](/conceitos/tanstack-query-no-react-native) resolvem. Aqui há fila, conflito e trabalho sem sinal, e é isso que paga a conta.
