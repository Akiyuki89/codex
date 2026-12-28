> [!definicao]
>
> **Medir** é rodar a mesma ação nas duas versões, do mesmo jeito, várias vezes. Sem a versão ingênua, “ficou rápido” é uma impressão. Com ela, dá para dizer quanto, onde e **a que preço**.

> [!analogia] A parada nos boxes
>
> Na corrida, o carro para nos boxes por poucos segundos. A equipe filma tudo e olha **quadro a quadro**: quem levantou o carro, quem esperou a pistola. O mecânico mais forte nem sempre é o problema. Às vezes são quatro pessoas em fila para usar uma ferramenta só. Eles não mandam ninguém correr mais. Tiram a fila. E cronometram de novo, na mesma pista.

```animacao
boxes-rn
```

## A versão ingênua

Ela funciona, usa `FlatList`, tem chave em cada linha e passa pelo [React Compiler](/conceitos/react-compiler-no-react-native). São bons hábitos com cinco escolhas caras, numeradas nos comentários:

```tsx medir/ingenua.tsx
import { openDatabaseAsync } from 'expo-sqlite';
import { createContext, use, useEffect, useMemo, useState } from 'react';
import { AppState, FlatList, Text, TextInput, View } from 'react-native';
import type { Novidades, Produto } from '@/aplicacao/portas';
import { semAcento } from '@/dominio/busca';
import { emReais } from '@/dominio/dinheiro';
import { Botao, estilos } from '@/ui/pecas';

// A mesma tela, escrita do jeito que quase todo mundo começa. Funciona, e está lenta por cinco motivos.
const API = process.env.EXPO_PUBLIC_API ?? 'http://127.0.0.1:30480';
const banco = openDatabaseAsync('ingenua.db');
type Sacola = Record<string, number>;
const Contexto = createContext<{ sacola: Sacola; somar: (id: string, n: number) => void }>(null!);

async function sincronizar() {
  const db = await banco;
  await db.execAsync(`CREATE TABLE IF NOT EXISTS produtos
    (id TEXT PRIMARY KEY, nome TEXT, banca TEXT, centavos INTEGER, estoque INTEGER);
    CREATE TABLE IF NOT EXISTS guardados (nome TEXT PRIMARY KEY, valor TEXT);`);
  let marca = 0;
  for (let temMais = true; temMais;) {
    const lote: Novidades = await (await fetch(`${API}/catalogo?desde=${marca}`)).json(); // 1. tudo, toda vez
    await db.withTransactionAsync(async () => {
      for (const p of lote.produtos) {
        // 2. uma ida ao banco por produto
        const valores = [p.id, p.nome, p.banca, p.centavos, p.estoque];
        await db.runAsync('INSERT OR REPLACE INTO produtos VALUES (?, ?, ?, ?, ?)', valores);
      }
    });
    ({ marca, temMais } = lote);
  }
}

function Linha({ produto }: { produto: Produto }) {
  const { sacola, somar } = use(Contexto); // 3. a sacola inteira, em toda linha
  const quantos = sacola[produto.id] ?? 0;
  return (
    <View style={[estilos.bloco, estilos.linha]} testID="linha">
      <View style={estilos.cresce}>
        <Text style={estilos.forte}>{produto.nome}</Text>
        <Text style={estilos.fraco}>
          {emReais(produto.centavos)} · {produto.banca} · tem {produto.estoque}
        </Text>
      </View>
      {quantos > 0 && <Text aria-label={`${quantos} na sacola`}>{quantos}</Text>}
      <Botao titulo="+" rotulo={`Pôr ${produto.nome}`} aoTocar={() => somar(produto.id, 1)} />
    </View>
  );
}

export default function Ingenua() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [sacola, setSacola] = useState<Sacola>({});
  const [texto, setTexto] = useState('');

  useEffect(() => {
    const carregar = async () =>
      setProdutos(await (await banco).getAllAsync<Produto>('SELECT * FROM produtos ORDER BY nome')); // 4. os cinco mil
    const atualizar = () => sincronizar().then(carregar);
    void carregar().catch(() => {});
    void atualizar();
    const ouvinte = AppState.addEventListener('change', () => void atualizar());
    return () => ouvinte.remove();
  }, []);

  const valor = useMemo(
    () => ({
      sacola,
      somar(id: string, n: number) {
        const nova = { ...sacola, [id]: (sacola[id] ?? 0) + n };
        setSacola(nova);
        void banco.then((db) =>
          db.runAsync("INSERT OR REPLACE INTO guardados VALUES ('sacola', ?)", JSON.stringify(nova)),
        );
      },
    }),
    [sacola],
  );

  const achados = produtos.filter((p) => semAcento(`${p.nome} ${p.banca}`).includes(semAcento(texto))); // 5. a cada letra
  return (
    <Contexto value={valor}>
      <View style={estilos.tela}>
        <TextInput aria-label="Buscar na feira" value={texto} onChangeText={setTexto} style={estilos.campo} />
        <FlatList
          data={achados}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => <Linha produto={item} />}
        />
      </View>
    </Contexto>
  );
}
```

| Escolha | O que ela provoca |
| --- | --- |
| Baixar o catálogo todo a cada abertura | 456 KB, mesmo sem novidade |
| Gravar um por um | Cinco mil idas ao banco |
| Sacola inteira no Context | Um toque desenha todas as linhas |
| Os cinco mil no estado | Uma novidade refaz cinco mil objetos |
| `filter` a cada letra | Cinco mil textos sem acento, por letra |

## Quem mede

Primeiro, um servidor de arquivos para o aplicativo empacotado:

```ts medir/servir.ts
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';

const tipos: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
};

/** Serve a pasta do `expo export -p web` com os dois cabeçalhos que o SQLite pede no navegador. */
export const servirPasta = (pasta: string) =>
  createServer(async (pedido, resposta) => {
    const caminho = normalize(decodeURIComponent(new URL(pedido.url ?? '/', 'http://x').pathname));
    const arquivo = extname(caminho) ? caminho : 'index.html';
    const conteudo = await readFile(join(pasta, arquivo)).catch(() => null);
    if (!conteudo) return void resposta.writeHead(404).end();
    resposta.writeHead(200, {
      'content-type': tipos[extname(arquivo)] ?? 'application/octet-stream',
      'cross-origin-embedder-policy': 'credentialless',
      'cross-origin-opener-policy': 'same-origin',
    });
    resposta.end(conteudo);
  });

export async function escutar(servidor: Server, porta = 0) {
  servidor.listen(porta, '127.0.0.1');
  await once(servidor, 'listening');
  return `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
}
```

Depois, o programa que abre o Chromium, repete as ações e pergunta ao navegador quanto tempo a página **trabalhou**:

```ts medir/navegador.ts
import { chromium, type Page } from 'playwright';
import { criarBanca } from '../servidor/banca.ts';
import { inventarFeira } from '../servidor/feira.ts';
import { emReais } from '../src/dominio/dinheiro.ts';
import { criarServidor } from '../servidor/servidor.ts';
import { escutar, servirPasta } from './servir.ts';

const LENTIDAO = 4; // a página fica 4 vezes mais lenta, para lembrar um celular comum
const banca = criarBanca(inventarFeira());
await escutar(criarServidor(banca), 30480);
const endereco = await escutar(servirPasta('dist-medir'));
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM });

const pintou = (pagina: Page) =>
  pagina.evaluate(
    () =>
      new Promise<number>((ok) =>
        requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now()))),
      ),
  );

let rodada = 0;

async function medir(caminho: string) {
  const contexto = await navegador.newContext({ viewport: { width: 360, height: 640 } });
  const pagina = await contexto.newPage();
  const cdp = await contexto.newCDPSession(pagina);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: LENTIDAO });
  await cdp.send('Performance.enable');
  const ocupado = async () => {
    const { metrics } = await cdp.send('Performance.getMetrics');
    return metrics.find((m) => m.name === 'TaskDuration')!.value * 1000;
  };
  /** Meio segundo quase sem trabalho: a página terminou o que estava fazendo. */
  const sossegar = async () => {
    for (let antes = await ocupado(); ;) {
      await pagina.waitForTimeout(500);
      const agora = await ocupado();
      if (agora - antes < 15) return agora;
      antes = agora;
    }
  };
  /** Quanto a página trabalhou por causa de uma ação. */
  const trabalho = async (acao: () => Promise<unknown>, vezes = 1) => {
    const antes = await sossegar();
    await acao();
    return Math.round(((await sossegar()) - antes) / vezes);
  };
  const primeira = pagina.getByTestId('linha').first();
  const abrir = async () => {
    await pagina.goto(`${endereco}/${caminho}`);
    await primeira.waitFor();
    return Math.round(await pintou(pagina));
  };

  const instalar = await abrir();
  await sossegar();
  const reabrir = await abrir();
  await sossegar();

  const mais = pagina.getByRole('button', { name: /^Pôr / }).nth(2);
  const tocar = await trabalho(async () => {
    for (let i = 0; i < 10; i++) await mais.click();
  }, 10);

  const campo = pagina.getByRole('textbox');
  const digitar = await trabalho(() => campo.pressSequentially('queijo', { delay: 120 }), 6);
  await campo.fill('');

  // Duzentos preços mudam na feira, e a pessoa volta para o aplicativo.
  const centavos = 100_000 + ++rodada;
  for (let i = 0; i < 200; i++) banca.mexer(`p${i * 25 + 5}`, { centavos });
  const novidades = await trabalho(async () => {
    await pagina.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await pagina.getByText(emReais(centavos)).first().waitFor();
  });
  await contexto.close();
  return { instalar, reabrir, tocar, digitar, novidades };
}

type Medida = Awaited<ReturnType<typeof medir>>;
const mediana = (rodadas: Medida[]) =>
  Object.fromEntries(
    (Object.keys(rodadas[0]!) as (keyof Medida)[]).map((nome) => {
      const valores = rodadas.map((r) => r[nome]).sort((a, b) => a - b);
      return [nome, `${valores[1]} (${valores[0]} a ${valores.at(-1)})`];
    }),
  );

const ingenua: Medida[] = [];
const rapida: Medida[] = [];
for (let i = 0; i < 3; i++) {
  ingenua.push(await medir('ingenua'));
  rapida.push(await medir(''));
}
console.log('Em ms, no Chromium. Mediana de três rodadas (menor a maior).');
console.table({ ingênua: mediana(ingenua), rápida: mediana(rapida) });
process.exit(0);
```

Não cronometramos do clique até a tela, porque a espera do relógio e a do mouse se misturam. O `TaskDuration` conta só o trabalho.

## No Chromium

Notebook, Chrome for Testing 161, página quatro vezes mais lenta, tela de 360 × 640. Mediana de três rodadas, e entre parênteses a menor e a maior:

| Ação | Ingênua | Nossa |
| --- | --- | --- |
| Primeira abertura | 6.706 ms (6.221 a 7.248) | 1.199 ms (1.181 a 1.318) |
| Reabrir | 1.010 ms (989 a 1.012) | 978 ms (960 a 1.009) |
| Trabalho por toque no “+” | 37 ms (36 a 51) | 20 ms (20 a 21) |
| Trabalho por letra na busca | 45 ms (42 a 48) | 26 ms (25 a 26) |
| Trabalho com 200 preços novos | 1.765 ms (1.712 a 2.595) | 47 ms (44 a 50) |

A última linha é a que a pessoa sente. São quase dois segundos de tela dura toda vez que ela volta ao aplicativo. Nessa ação entram três das cinco escolhas de uma vez: baixar tudo, gravar um por um e refazer a lista.

## No Node

Aqui medimos as peças soltas, com o SQLite do próprio Node em disco. A conta é sempre a mesma: `performance.now()` antes e depois, várias vezes, e a mediana.

```ts medir/node.ts
const gravar = {
  'um por um, soltos': await mediana(3, () => umPorUm(soltos.db)),
  'um por um, em uma transação': await mediana(5, () => juntos.escrever(() => umPorUm(juntos.db))),
  'cinco lotes de mil, em JSON': await mediana(5, async () => {
    for (let i = 0; i < 5; i++) {
      await catalogo.aplicar({ produtos: feira.slice(i * 1000, (i + 1) * 1000), marca: i, temMais: i < 4 });
    }
  }),
};
```

| Gravar cinco mil produtos | Tempo |
| --- | --- |
| Um por um, sem transação | 2.132 ms |
| Um por um, dentro de uma transação | 55 ms |
| Cinco lotes de mil, em JSON | 45 ms |

Sem transação, o SQLite confirma **cada produto** no disco. A primeira versão ingênua fazia isso, e a primeira abertura no Chromium levou **50 segundos**. Pusemos a transação nela para a comparação não ser covardia.

| Trinta encomendas guardadas, servidor com 200 ms de atraso | Tempo |
| --- | --- |
| Uma por vez | 6,1 s |
| Três por vez | 2,1 s |
| Seis por vez | 1,1 s |

Ficamos em três. Seis é mais rápido, mas quando a rede volta o celular também está baixando o catálogo, e o servidor recebe todos os celulares do bairro juntos.

## O que não melhorou

1. **Reabrir.** Ler quarenta produtos em vez de cinco mil poupou 4 ms no Node. No navegador, isso some perto do segundo gasto para carregar o JavaScript e o SQLite. Se a [abertura](/conceitos/tempo-de-abertura-no-react-native) for o seu problema, a lista não é o lugar.
2. **O JSON, no Node.** De 55 para 45 ms, quase nada. Ali o banco está ao lado do JavaScript. O lote compensa quando cada ida **atravessa** para outro lugar: outra thread no celular, um *worker* no navegador.
3. **O índice de texto.** A busca caiu de 0,7 para 0,1 ms. Ninguém vê, e ele traz mais uma tabela para manter em dia.

## Repita

```bash
npx playwright install chromium
npm run medir
```

Leva uns dois minutos, com o servidor de mentira **desligado**, porque a medição liga o dela na mesma porta. Feche os outros programas e não compare os seus milissegundos com os nossos: compare as **proporções**.

> [!nao] Medir no `expo start`
>
> Em desenvolvimento, o React faz conferências extras e nada está comprimido. A ordem das coisas muda, e você otimiza o que não era problema. Meça sempre o resultado do `expo export` ou um pacote de produção.

> [!atencao] Falta o celular
>
> Nada aqui prova que a Feirinha é fluida em um Android de entrada. O Chromium desenha em HTML, e o celular, em peças nativas. As proporções costumam ter a mesma direção, mas não o mesmo tamanho. Antes de publicar, repita as cinco ações em um [aparelho fraco](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native).
