> [!definicao]
>
> Aqui o **conflito** é entre pessoas: duas querem a mesma caixa, e cada celular acha que ela existe. Nenhum aparelho pode decidir isso sozinho. O **servidor** é o único lugar em que o estoque é de verdade, e o trabalho do aplicativo é lidar bem com o “não deu”.

> [!analogia] A última cadeira da dança
>
> A música para, e há uma cadeira para duas crianças. As duas **têm certeza** de que chegaram primeiro. Quem decide é o adulto ao lado, que viu. Ele não briga com ninguém: aponta a cadeira para uma e diz à outra o que **ainda há**, um banquinho. Ela pode aceitar ou sair. E se, enquanto pensava, alguém sentou no banquinho? O adulto olha de novo e conta a verdade de novo.

```animacao
danca-das-cadeiras-rn
```

## O contrato

```ts src/contrato.ts
import { z } from 'zod';

// O que viaja entre o celular e o servidor. Os dois lados conferem com este mesmo arquivo.

export const Item = z.object({
  produtoId: z.string().min(1),
  nome: z.string(),
  centavos: z.number().int().nonnegative(),
  quantidade: z.number().int().positive().max(999),
  combinado: z.enum(['aceito-menos', 'tudo-ou-nada', 'me-pergunte']),
});

const Mudanca = z.object({
  produtoId: z.string(),
  nome: z.string(),
  motivo: z.enum(['acabou', 'tem-menos', 'preco-subiu']),
  de: z.number(),
  para: z.number(),
});

export const Pedido = z.object({ itens: z.array(Item).min(1).max(200) });

export const Resposta = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('confirmou'), itens: z.array(Item), mudancas: z.array(Mudanca) }),
  z.object({ tipo: z.literal('propos'), itens: z.array(Item), mudancas: z.array(Mudanca) }),
  z.object({ tipo: z.literal('recusou'), motivo: z.string() }),
  z.object({ tipo: z.literal('cancelou') }),
]);

export const Novidades = z.object({
  produtos: z.array(
    z.object({
      id: z.string(),
      nome: z.string(),
      banca: z.string(),
      centavos: z.number().int(),
      estoque: z.number().int(),
    }),
  ),
  marca: z.number().int(),
  temMais: z.boolean(),
});
```

O mesmo arquivo confere os dois lados. No servidor, ele barra um pedido com `quantidade: -5`, que **devolveria** estoque. No celular, barra uma resposta que não é nossa.

## O celular fala

```ts src/infra/servidor-http.ts
import type { Entrega, Servidor } from '../aplicacao/portas';
import { Novidades, Resposta } from '../contrato';

const LIMITE = 15_000;

export function servidorHttp(endereco: string): Servidor {
  return {
    async entregar({ chave, tipo, encomendaId, itens }): Promise<Entrega> {
      let resposta: Response;
      let corpo: unknown;
      try {
        resposta = await fetch(`${endereco}/encomendas/${encomendaId}`, {
          method: tipo === 'fazer' ? 'PUT' : 'DELETE',
          headers: { 'content-type': 'application/json', 'idempotency-key': chave },
          body: tipo === 'fazer' ? JSON.stringify({ itens }) : undefined,
          signal: AbortSignal.timeout(LIMITE),
        });
        corpo = await resposta.json().catch(() => null);
      } catch {
        return { tipo: 'sem-rede' };
      }

      const lida = Resposta.safeParse(corpo);
      if (lida.success) return { tipo: 'respondeu', resposta: lida.data };

      const { status, headers } = resposta;
      if (status === 408 || status === 429 || status >= 500 || resposta.ok) {
        const segundos = Number(headers.get('retry-after'));
        return { tipo: 'ocupado', esperarMs: segundos > 0 ? segundos * 1000 : undefined };
      }
      return {
        tipo: 'respondeu',
        resposta: { tipo: 'recusou', motivo: `O servidor não aceitou o pedido (${status}).` },
      };
    },

    async novidades(desde) {
      const resposta = await fetch(`${endereco}/catalogo?desde=${desde}`, {
        signal: AbortSignal.timeout(LIMITE),
      });
      return Novidades.parse(await resposta.json());
    },
  };
}
```

Três detalhes de quem já se queimou:

- **A tela de login do Wi-Fi.** No shopping, a rede responde a qualquer pedido com uma página “aceite os termos” e o código 200. Quem olha só o código acha que deu certo e **joga a encomenda fora**. Aqui, um 200 que não segue o contrato conta como servidor ocupado, e a carta fica.
- **400 é recusa definitiva.** Um pedido mal escrito continuará mal escrito daqui a cinco minutos.
- **`Retry-After`** é o servidor dizendo quando voltar. Se ele disse, obedecemos.

## O servidor decide

```ts servidor/banca.ts
import type { Resposta } from '../src/aplicacao/portas.ts';
import { atender } from '../src/dominio/atender.ts';
import type { Item } from '../src/dominio/encomenda.ts';

export type NoServidor = {
  id: string;
  nome: string;
  banca: string;
  centavos: number;
  estoque: number;
  versao: number;
};

/** A verdade da feira. Fica na memória: no lugar de verdade, seria um banco com transação. */
export function criarBanca(produtos: Omit<NoServidor, 'versao'>[]) {
  let versao = 0;
  const estante = new Map<string, NoServidor>(produtos.map((p) => [p.id, { ...p, versao: ++versao }]));
  const respostas = new Map<string, Resposta>();
  const confirmadas = new Map<string, Item[]>();
  const canceladas = new Set<string>();

  function mexer(id: string, troca: Partial<Pick<NoServidor, 'centavos' | 'estoque'>>) {
    const produto = estante.get(id);
    if (produto) estante.set(id, { ...produto, ...troca, versao: ++versao });
  }
  const estoque = (id: string) => estante.get(id)?.estoque ?? 0;

  function decidir(encomendaId: string, pedido: Item[]): Resposta {
    if (canceladas.has(encomendaId)) return { tipo: 'recusou', motivo: 'Esta encomenda já foi cancelada.' };
    const { itens, mudancas, perguntar } = atender(pedido, (id) => estante.get(id));
    if (itens.length === 0) return { tipo: 'recusou', motivo: 'Acabou tudo o que você pediu.' };
    if (perguntar) return { tipo: 'propos', itens, mudancas };

    for (const { produtoId, quantidade } of itens)
      mexer(produtoId, { estoque: estoque(produtoId) - quantidade });
    confirmadas.set(encomendaId, itens);
    return { tipo: 'confirmou', itens, mudancas };
  }

  return {
    estoque,
    mexer,

    /** A mesma chave recebe a mesma resposta, e a banca não separa duas vezes. */
    fazer(encomendaId: string, chave: string, pedido: Item[]) {
      const resposta = respostas.get(chave) ?? decidir(encomendaId, pedido);
      respostas.set(chave, resposta);
      return resposta;
    },

    /** Vale até para encomenda que ainda não chegou: a marca fica, e ela é recusada depois. */
    cancelar(encomendaId: string): Resposta {
      if (!canceladas.has(encomendaId)) {
        for (const { produtoId, quantidade } of confirmadas.get(encomendaId) ?? []) {
          mexer(produtoId, { estoque: estoque(produtoId) + quantidade });
        }
        canceladas.add(encomendaId);
      }
      return { tipo: 'cancelou' };
    },

    novidades(desde: number, limite = 1000) {
      const mudaram = [...estante.values()]
        .filter((p) => p.versao > desde)
        .sort((a, b) => a.versao - b.versao);
      const pagina = mudaram.slice(0, limite);
      return {
        produtos: pagina.map(({ versao: _, ...produto }) => produto),
        marca: pagina.at(-1)?.versao ?? desde,
        temMais: mudaram.length > limite,
      };
    },
  };
}

export type Banca = ReturnType<typeof criarBanca>;
```

Leia o `fazer` com calma. Ele procura a chave **antes** de decidir. A segunda carta igual recebe a resposta guardada da primeira, e o estoque baixa uma vez só. O nome disso é [idempotência](/conceitos/consumidor-idempotente).

O `cancelar` guarda uma marca mesmo que nunca tenha visto a encomenda. Parece estranho, mas acontece: o pedido fica preso em uma rede lenta, o prazo vence, e o cancelamento chega primeiro. Sem a marca, o pedido atrasado chegaria depois e seria **aceito**.

```ts servidor/servidor.ts
import { createServer, type IncomingMessage } from 'node:http';
import { setTimeout as dormir } from 'node:timers/promises';
import { Pedido } from '../src/contrato.ts';
import type { Banca } from './banca.ts';

/** Defeitos para ligar nos testes e na demonstração. */
export type Defeitos = { atraso?: number; perderRespostas?: number; ocupado?: number };

async function lerCorpo(pedido: IncomingMessage) {
  let texto = '';
  for await (const pedaco of pedido) {
    texto += pedaco;
    if (texto.length > 100_000) return null;
  }
  try {
    return JSON.parse(texto) as unknown;
  } catch {
    return null;
  }
}

export function criarServidor(banca: Banca, defeitos: Defeitos = {}) {
  return createServer(async (pedido, resposta) => {
    const responder = (status: number, corpo: unknown, cabecalhos = {}) => {
      if ((defeitos.perderRespostas ?? 0) > 0 && pedido.method !== 'GET') {
        defeitos.perderRespostas!--; // o trabalho já foi feito, e o “ok” some no caminho
        return void pedido.socket.destroy();
      }
      const texto = JSON.stringify(corpo);
      resposta.writeHead(status, { 'content-type': 'application/json', ...cabecalhos }).end(texto);
    };

    // Só para a versão web, que roda em outra porta.
    resposta.setHeader('access-control-allow-origin', '*');
    resposta.setHeader('access-control-allow-headers', 'content-type, idempotency-key');
    resposta.setHeader('access-control-allow-methods', 'GET, PUT, DELETE');
    if (pedido.method === 'OPTIONS') return void resposta.writeHead(204).end();

    if (defeitos.atraso) await dormir(defeitos.atraso);
    const url = new URL(pedido.url ?? '/', 'http://feira');

    if (pedido.method === 'GET' && url.pathname === '/catalogo') {
      return responder(200, banca.novidades(Number(url.searchParams.get('desde')) || 0));
    }

    const id = /^\/encomendas\/([\w-]{1,64})$/.exec(url.pathname)?.[1];
    const chave = pedido.headers['idempotency-key'];
    if (!id || typeof chave !== 'string') return responder(404, { erro: 'Não conheço esse caminho.' });

    if ((defeitos.ocupado ?? 0) > 0) {
      defeitos.ocupado!--;
      return responder(503, { erro: 'Um minuto.' }, { 'retry-after': '2' });
    }
    if (pedido.method === 'DELETE') return responder(200, banca.cancelar(id));

    const corpo = Pedido.safeParse(await lerCorpo(pedido));
    if (pedido.method !== 'PUT' || !corpo.success) return responder(400, { erro: 'Pedido mal escrito.' });
    const decisao = banca.fazer(id, chave, corpo.data.itens);
    responder(decisao.tipo === 'confirmou' ? 200 : 409, decisao);
  });
}
```

Os `Defeitos` são a melhor parte. O `perderRespostas` faz o trabalho e corta a conexão antes do “ok”. É a falha mais traiçoeira de todas, e aqui ela acontece quando o teste manda.

## A pessoa decide

```tsx src/ui/encomendas.tsx
import { FlatList, Text, View } from 'react-native';
import { emReais } from '@/dominio/dinheiro';
import { type Encomenda, type Mudanca, total } from '@/dominio/encomenda';
import { Botao, estilos } from './pecas';
import { useConsulta, useServicos } from './servicos';

const titulos: Record<Encomenda['situacao']['tipo'], string> = {
  'na-fila': 'Guardada no aparelho. Vai quando houver internet.',
  confirmada: 'A banca confirmou.',
  'precisa-de-voce': 'Mudou alguma coisa. Precisamos de você.',
  recusada: 'Não foi possível.',
  cancelando: 'Cancelando. Vai quando houver internet.',
  cancelada: 'Cancelada.',
};

export function explicar({ nome, motivo, de, para }: Mudanca) {
  if (motivo === 'acabou') return `${nome}: acabou.`;
  if (motivo === 'tem-menos') return `${nome}: você pediu ${de}, e há ${para}.`;
  return `${nome}: era ${emReais(de)}, agora é ${emReais(para)}.`;
}

function Cartao({ encomenda }: { encomenda: Encomenda }) {
  const { encomendar } = useServicos();
  const { id, itens, situacao } = encomenda;
  const mudancas = 'mudancas' in situacao ? situacao.mudancas : [];
  const valor = total(situacao.tipo === 'precisa-de-voce' ? situacao.proposta : itens);

  return (
    <View style={estilos.bloco}>
      <Text style={estilos.forte}>{titulos[situacao.tipo]}</Text>
      <Text>{itens.map((item) => `${item.quantidade} × ${item.nome}`).join(', ')}</Text>
      {mudancas.map((mudanca) => (
        <Text key={mudanca.produtoId + mudanca.motivo}>{explicar(mudanca)}</Text>
      ))}
      {situacao.tipo === 'recusada' && <Text>{situacao.motivo}</Text>}
      <View style={estilos.linha}>
        {situacao.tipo === 'precisa-de-voce' && (
          <Botao titulo={`Aceitar por ${emReais(valor)}`} aoTocar={() => void encomendar.aceitar(id)} />
        )}
        {(situacao.tipo === 'na-fila' ||
          situacao.tipo === 'confirmada' ||
          situacao.tipo === 'precisa-de-voce') && (
          <Botao titulo="Cancelar" aoTocar={() => void encomendar.cancelar(id)} />
        )}
      </View>
    </View>
  );
}

export function TelaDasEncomendas() {
  const { encomendar } = useServicos();
  const encomendas = useConsulta('encomendas', encomendar.listar);

  return (
    <FlatList
      style={estilos.tela}
      data={encomendas ?? []}
      keyExtractor={(encomenda) => encomenda.id}
      renderItem={({ item }) => <Cartao encomenda={item} />}
      ListEmptyComponent={encomendas && <Text style={estilos.bloco}>Nenhuma encomenda ainda.</Text>}
    />
  );
}
```

A tela mostra **o que mudou** e **quanto vai custar**, no próprio botão. “Conflito na sincronização” não ajuda ninguém a escolher.

## A prova

```text npm test -- --verbose (trecho)
✓ dois celulares pedem duas, e só há três: a feira nunca vende quatro
✓ a proposta aceita vai como pedido novo e é confirmada
✓ enquanto a pessoa pensava, acabou: a resposta é honesta de novo
✓ com “aceito menos” combinado, ninguém é incomodado
✓ cancelar devolve o estoque uma vez só, mesmo com a resposta perdida
✓ o cancelamento que chega primeiro impede a encomenda atrasada
✓ o Wi-Fi com tela de login responde 200 com uma página: a carta não se perde
```

O primeiro deles, inteiro:

```ts testes/conflitos.test.ts
test('dois celulares pedem duas, e só há três: a feira nunca vende quatro', async () => {
  const feira = await abrirFeira();
  const [ana, beto] = await Promise.all([pedir(feira, 2), pedir(feira, 2)]);
  await Promise.all([ana.carteiro.passar(), beto.carteiro.passar()]);

  expect([await ana.situacoes(), await beto.situacoes()].flat().sort()).toEqual([
    'confirmada',
    'precisa-de-voce',
  ]);
  expect(feira.banca.estoque('tomate')).toBe(1);
});
```

> [!nao] Baixar o estoque no celular
>
> Parece gentil: a pessoa fecha a encomenda, e o aplicativo já mostra “tem 1”. Mas se o servidor recusar, alguém precisa somar de volta, e o número local vira uma terceira versão da verdade. O estoque da tela é sempre **o último que o servidor contou**.

> [!atencao] A proposta não segura a cadeira
>
> Entre a proposta e o “aceito”, outra pessoa pode levar tudo. Segurar por quinze minutos é possível, e custa caro: quem não responde deixa produto parado na banca. Preferimos dizer a verdade duas vezes.
