> [!definicao]
>
> Um **repositório** é a peça que guarda a resposta para “de onde vêm estes dados?”. A tela pede barracas. Ele decide se usa a cópia do aparelho, se vai à rede ou se faz as duas coisas. É uma [porta](/conceitos/portas-e-adaptadores-no-celular-no-react-native) que fala de dados.

> [!analogia] O balcão da farmácia
>
> Você pede o remédio no **balcão**. O atendente olha a prateleira. Tem, e está na validade? Entrega. Venceu? Busca no depósito. O depósito fechou? Ele pode oferecer o que tem e **avisar a data**. Você não entra atrás do balcão, nem sabe onde fica o depósito. Só pediu.

```animacao
farmacia-rn
```

## O que a tela recebe

Uma lista não basta. Quem mostra precisa saber se a informação é de agora:

```ts src/ofertas/aplicacao/ofertas.ts
export type Oferta = { id: string; produto: string; centavos: number };

export type ListaDeOfertas = { ofertas: Oferta[]; de: Date; atualizada: boolean };

export interface Ofertas {
  listar(): Promise<ListaDeOfertas>;
}
```

Com `atualizada: false`, a tela escreve “preços de ontem, 18h”. Sem esse campo, ela mentiria em silêncio.

## A decisão

O repositório junta duas fontes e um relógio. Ele não conhece SQLite nem `fetch`:

```ts src/ofertas/dados/ofertas-com-copia.ts
import type { ListaDeOfertas, Oferta, Ofertas } from '../aplicacao/ofertas';

export type Copia = { ofertas: Oferta[]; de: Date };

type Fontes = {
  aparelho: { ler(): Promise<Copia | null>; gravar(copia: Copia): Promise<void> };
  rede: { buscar(): Promise<Oferta[]> };
  agora: () => Date;
  validadeEmMs: number;
};

export function ofertasComCopia({ aparelho, rede, agora, validadeEmMs }: Fontes): Ofertas {
  let emAndamento: Promise<ListaDeOfertas> | null = null;

  const listar = async (): Promise<ListaDeOfertas> => {
    const copia = await aparelho.ler();
    if (copia && agora().getTime() - copia.de.getTime() < validadeEmMs) return { ...copia, atualizada: true };

    try {
      const nova = { ofertas: await rede.buscar(), de: agora() };
      await aparelho.gravar(nova);
      return { ...nova, atualizada: true };
    } catch (erro) {
      if (copia) return { ...copia, atualizada: false };
      throw erro;
    }
  };

  return {
    listar: () => (emAndamento ??= listar().finally(() => { emAndamento = null; })),
  };
}
```

São quatro caminhos:

| Cópia no aparelho | Rede | Resposta |
| --- | --- | --- |
| Dentro da validade | Nem é chamada | A cópia |
| Vencida ou ausente | Responde | A nova, já guardada |
| Vencida | Falha | A cópia, com `atualizada: false` |
| Ausente | Falha | O erro |

A variável `emAndamento` resolve um problema discreto. Três telas pedindo ao mesmo tempo fariam três buscas. Com ela, a segunda e a terceira **pegam carona** na primeira.

## A cópia, no SQLite

```ts src/ofertas/dados/copia-no-sqlite.ts
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Copia } from './ofertas-com-copia';

type Linha = { id: string; produto: string; centavos: number; de: number };

export async function criarTabela(banco: SQLiteDatabase): Promise<void> {
  await banco.execAsync(
    'CREATE TABLE IF NOT EXISTS ofertas (id TEXT PRIMARY KEY, produto TEXT NOT NULL, centavos INTEGER NOT NULL, de INTEGER NOT NULL)',
  );
}

export const copiaNoSqlite = (banco: SQLiteDatabase) => ({
  async ler(): Promise<Copia | null> {
    const linhas = await banco.getAllAsync<Linha>('SELECT id, produto, centavos, de FROM ofertas ORDER BY produto');
    const [primeira] = linhas;
    if (!primeira) return null;
    return { ofertas: linhas.map(({ de: _, ...oferta }) => oferta), de: new Date(primeira.de) };
  },

  async gravar({ ofertas, de }: Copia): Promise<void> {
    await banco.withTransactionAsync(async () => {
      await banco.runAsync('DELETE FROM ofertas');
      for (const o of ofertas) {
        await banco.runAsync('INSERT INTO ofertas VALUES (?, ?, ?, ?)', o.id, o.produto, o.centavos, de.getTime());
      }
    });
  },
});
```

A [transação](/conceitos/sqlite-no-expo) garante que ninguém leia a tabela entre o apagar e o preencher. Se o aplicativo fechar no meio, a cópia velha continua inteira.

> [!nao] Lista vazia parece “sem cópia”
>
> Neste desenho, um dia **sem ofertas** não deixa linha nenhuma, e o aplicativo volta à rede toda vez. Para a Feirinha, tudo bem. Se isso pesar, guarde a data em uma tabela à parte.

## E o TanStack Query?

Ele também guarda respostas. Então são dois caches? Depende de onde cada um guarda:

| | TanStack Query | Repositório |
| --- | --- | --- |
| Onde | Na memória | No aparelho |
| Sobrevive a fechar o aplicativo | Não, sem ajuda | Sim |
| Cuida de | Carregando, erro, tela que volta | Validade, cópia sem internet |

Eles se empilham bem. A tela usa o Query, e a função de busca dele é o repositório:

```ts src/ofertas/tela/usar-ofertas.ts
import { useQuery } from '@tanstack/react-query';
import type { Ofertas } from '../aplicacao/ofertas';

export const usarChave = ['ofertas'] as const;

export function useOfertas(repositorio: Ofertas) {
  return useQuery({ queryKey: usarChave, queryFn: () => repositorio.listar(), networkMode: 'always' });
}
```

O `networkMode: 'always'` é necessário. Por padrão, o Query **pausa** a busca quando está sem internet, e o repositório nem seria chamado para entregar a cópia.

> [!nao] Um `Map` em memória dentro do repositório
>
> Aí, sim, são dois caches do mesmo tipo, com validades diferentes. Um diz que venceu, o outro que não. Deixe a memória com o Query.

## Quando é demais

Se o aplicativo não precisa funcionar sem internet, o [TanStack Query](/conceitos/tanstack-query-no-react-native) com a função de busca resolve, e o repositório seria uma camada que só repassa. Se a pessoa também **grava** sem internet, o assunto cresce: veja [aplicativo offline primeiro](/conceitos/aplicativo-offline-primeiro-no-react-native).

> [!atencao] Um repositório, várias perguntas
>
> `listar()`, `porBarraca(id)`, `maisBaratas()`: cada método é uma pergunta do aplicativo. Se aparecer um `consultar(sql)` ou um `get(url)`, o balcão virou porta aberta, e quem pede voltou a precisar saber onde fica o depósito.
