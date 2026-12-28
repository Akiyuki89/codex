> [!definicao]
>
> Um aplicativo que trabalha sem internet falha nos **intervalos**: entre gravar e enviar, entre o servidor aceitar e o “ok” chegar. Tocar na tela com o dedo quase nunca acerta esses instantes. O teste acerta todas as vezes.

> [!analogia] A simulação de incêndio na escola
>
> Uma vez por semestre, a sirene toca sem fogo nenhum. A diretora fecha **uma das saídas** de propósito, sem avisar, e cronometra. É assim que se descobre que a chave do portão estava na mochila do porteiro. No dia do incêndio, ninguém inventa nada. E a contagem no pátio é sempre a mesma conta: **quantos entraram** hoje tem de ser quantos estão ali.

```animacao
simulacao-de-incendio-rn
```

## Os quatro andares

| Andar | O que roda de verdade | Quantos |
| --- | --- | --- |
| Regras | Só as funções | 11 |
| Fila e conflitos | SQLite, HTTP e servidor | 15 |
| Caos | SQLite e três celulares | 4 |
| Telas | React Native Testing Library e SQLite | 4 |

Fora do Jest, há mais um roteiro: o aplicativo empacotado, no Chromium. O celular de teste e as configurações aparecem inteiros. Dos testes, mostramos os trechos que importam, e escrever os outros é um bom exercício.

```js jest.config.js
const caminhos = { '^@/(.*)$': '<rootDir>/src/$1' };

module.exports = {
  maxWorkers: 2,
  projects: [
    {
      // Regras, fila e servidor: Node puro, com rede e SQLite de verdade.
      displayName: 'sem tela',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/testes/**/*.test.ts'],
      transform: {
        '\\.[jt]sx?$': [
          'babel-jest',
          { presets: ['babel-preset-expo'], caller: { name: 'metro', platform: 'android' } },
        ],
      },
      moduleNameMapper: caminhos,
    },
    {
      displayName: 'telas',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/testes/**/*.test.tsx'],
      moduleNameMapper: caminhos,
      setupFiles: ['@shopify/flash-list/jestSetup'],
      transformIgnorePatterns: [
        '/node_modules/(?!(expo|@expo|react-native|@react-native|@shopify|test-renderer))',
      ],
    },
  ],
};
```

São dois projetos. O preset do Expo prepara o ambiente para componentes, e nele o `fetch` não vai à rede. Os testes da fila precisam de rede, então rodam em Node puro.

## O celular de teste

```ts testes/apoio/sqlite.ts
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';

/** O pedaço do expo-sqlite que usamos, por cima do SQLite que vem no Node. O SQL dos testes é de verdade. */
export function abrirSqlite(arquivo = ':memory:') {
  const real = new DatabaseSync(arquivo);
  const db = {
    execAsync: async (sql: string) => real.exec(sql),
    runAsync: async (sql: string, ...valores: SQLInputValue[]) => real.prepare(sql).run(...valores),
    getAllAsync: async (sql: string, ...valores: SQLInputValue[]) => real.prepare(sql).all(...valores),
    getFirstAsync: async (sql: string, ...valores: SQLInputValue[]) =>
      real.prepare(sql).get(...valores) ?? null,
    async withTransactionAsync(tarefa: () => Promise<void>) {
      real.exec('BEGIN');
      try {
        await tarefa();
        real.exec('COMMIT');
      } catch (erro) {
        real.exec('ROLLBACK');
        throw erro;
      }
    },
  };
  return db as unknown as SQLiteDatabase;
}
```

```ts testes/apoio/celular.ts
import type { AddressInfo } from 'node:net';
import { criarAtualizador } from '@/aplicacao/atualizar-catalogo';
import { criarAvisos } from '@/aplicacao/avisos';
import { criarCarteiro } from '@/aplicacao/carteiro';
import { criarEncomendar } from '@/aplicacao/encomendar';
import type { Aparelho, Servidor } from '@/aplicacao/portas';
import { abrirSacola } from '@/aplicacao/sacola';
import { prepararBanco } from '@/infra/banco';
import { cadernoNoSqlite } from '@/infra/caderno-sqlite';
import { catalogoNoSqlite } from '@/infra/catalogo-sqlite';
import { sacolaNoSqlite } from '@/infra/sacola-sqlite';
import { servidorHttp } from '@/infra/servidor-http';
import { type Banca, criarBanca } from '../../servidor/banca';
import { criarServidor, type Defeitos } from '../../servidor/servidor';
import { abrirSqlite } from './sqlite';

export const tomate = { id: 'tomate', nome: 'Tomate', banca: 'Banca Zuleide', centavos: 700, estoque: 3 };
export const queijo = { id: 'queijo', nome: 'Queijo', banca: 'Banca Cida', centavos: 2500, estoque: 10 };

let ids = 0;

/** Um relógio que só anda quando o teste manda, e um despertador que não toca sozinho. */
export function aparelhoDeTeste() {
  const relogio = { agora: 1_000_000, alarmes: [] as number[] };
  const aparelho: Aparelho = {
    agora: () => relogio.agora,
    novoId: () => `id-${++ids}`,
    sorteio: () => 1,
    despertar(ms) {
      relogio.alarmes.push(ms);
      return () => {};
    },
  };
  return { relogio, aparelho };
}

const abertos: { close(): unknown }[] = [];
afterEach(() => abertos.splice(0).forEach((servidor) => servidor.close()));

export async function abrirFeira(defeitos: Defeitos = {}, produtos = [tomate, queijo]) {
  const banca = criarBanca(produtos);
  const servidor = criarServidor(banca, defeitos);
  await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto));
  abertos.push(servidor);
  return { banca, defeitos, endereco: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}` };
}
export type Feira = { banca: Banca; defeitos: Defeitos; endereco: string };

/** O aplicativo inteiro sem a tela. Dois com o mesmo arquivo são o mesmo celular, aberto de novo. */
export async function ligarCelular(
  endereco: string,
  { arquivo = ':memory:', ...trocas }: { arquivo?: string; aparelho?: Aparelho; servidor?: Servidor } = {},
) {
  const aparelho = trocas.aparelho ?? aparelhoDeTeste().aparelho;
  const servidor = trocas.servidor ?? servidorHttp(endereco);
  const banco = await prepararBanco(abrirSqlite(arquivo));
  const caderno = cadernoNoSqlite(banco);
  const catalogo = catalogoNoSqlite(banco);
  const avisos = criarAvisos();
  const sacola = await abrirSacola(sacolaNoSqlite(banco), avisos);
  const carteiro = criarCarteiro({ caderno, servidor, aparelho, avisos });
  const atualizar = criarAtualizador(catalogo, servidor, avisos);
  const encomendar = criarEncomendar({ caderno, sacola, aparelho, avisos, haCartaNova: () => {} });
  const sincronizar = async () => (await carteiro.passar(), atualizar());
  const situacoes = async () => (await caderno.encomendas()).map((e) => e.situacao.tipo);
  return { avisos, banco, caderno, carteiro, catalogo, encomendar, sacola, sincronizar, situacoes };
}
```

O `ligarCelular` é outra [montagem](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native). Usa as mesmas peças do aplicativo e troca o relógio e o banco. Ligar dois com o **mesmo arquivo** é fechar o aplicativo e abrir de novo.

## O caos

Os testes comuns provocam as falhas que imaginamos. Este sorteia:

```ts testes/caos.test.ts
const redePessima: Servidor = {
  async novidades() {
    throw new Error('não usado');
  },
  async entregar({ tipo, chave, encomendaId, itens }) {
    await Promise.resolve();
    if (sorte() < 0.2) return { tipo: 'sem-rede' }; // nem chegou
    if (sorte() < 0.2) return { tipo: 'ocupado' };
    const resposta =
      tipo === 'fazer' ? banca.fazer(encomendaId, chave, itens) : banca.cancelar(encomendaId);
    return sorte() < 0.3 ? { tipo: 'sem-rede' } : { tipo: 'respondeu', resposta }; // chegou, e o “ok” sumiu
  },
};
const ligar = (a: Aparelho) => ligarCelular('', { servidor: redePessima, aparelho: a });
```

Três celulares fazem, cancelam e aceitam encomendas por 150 passos, com preço mudando no meio. No fim, uma conta só: o que saiu do estoque é igual ao que os celulares dizem ter comprado.

```ts testes/caos.test.ts
for (const id of ['tomate', 'queijo']) {
  const vendidos = confirmados
    .filter((i) => i.produtoId === id)
    .reduce((soma, i) => soma + i.quantidade, 0);
  expect(banca.estoque(id)).toBe(estoque - vendidos);
}
expect(total(confirmados)).toBeGreaterThan(0);
```

A semente do sorteio é fixa. Se falhar, a mesma semente repete a mesma confusão, e dá para investigar.

## Os testes pegam mesmo?

Um teste que nunca falhou não provou nada. Plantamos seis defeitos, um por vez:

| Defeito plantado | Testes que falharam |
| --- | --- |
| O servidor esquece a chave | 5, com os quatro do caos |
| O cancelamento não deixa marca | 6, com os quatro do caos |
| A carta sai fora de ordem | 1 |
| A resposta não confere o dono | 1 |
| A confirmação atrasada vale | 3, com um do caos |
| A chave não muda com a revisão | 3 |

Repare na terceira e na quarta: o caos **não** pegou. As falhas que ele sorteia não criam esses dois casos. Sorteio não substitui o teste escrito para o caso.

## No navegador, de ponta a ponta

```ts testes/navegador.ts
api.closeAllConnections();
api.close();
await pagina.reload();
await pagina.getByRole('textbox').fill('pessego zuleide');
await pagina.getByRole('button', { name: 'Pôr Pêssego da serra' }).first().click();
await pagina.getByRole('button', { name: 'Sacola (1)' }).click();
await pagina.getByRole('button', { name: 'Fechar encomenda' }).click();
await pagina.getByText('Guardada no aparelho').waitFor();
console.log('✔ sem servidor: abriu, buscou e fechou a encomenda');
if (process.env.FOTO) await pagina.screenshot({ path: process.env.FOTO });

await pagina.reload();
await pagina.getByText('Guardada no aparelho').waitFor();
console.log('✔ recarregou a página, e a encomenda continua lá');
```

```text npm run test:web
✔ o catálogo chegou e foi para o banco do aparelho
✔ sem servidor: abriu, buscou e fechou a encomenda
✔ recarregou a página, e a encomenda continua lá
✔ o servidor voltou, e a encomenda foi entregue sozinha
```

É o `expo-sqlite` de verdade, na versão para navegador. Recarregar a página faz o papel de fechar o aplicativo.

## As regras de camada

```js eslint.config.js
const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

const camada = (nome, naoPode, message) => ({
  target: `./src/${nome}/**/*`,
  from: naoPode.map((outra) => `./src/${outra}/**/*`),
  message,
});

module.exports = defineConfig([
  { ignores: ['dist*/**', '.expo/**'] },
  expo,
  {
    files: ['src/**/*.{ts,tsx}'],
    settings: { 'import/resolver': { typescript: true } },
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            camada(
              'dominio',
              ['aplicacao', 'infra', 'ui', 'app'],
              'O domínio não conhece ninguém. Receba o valor como argumento.',
            ),
            camada(
              'aplicacao',
              ['infra', 'ui', 'app'],
              'Declare o que precisa em portas.ts e cumpra em infra.',
            ),
            camada('infra', ['ui', 'app'], 'Quem fala com o mundo de fora não sabe que há tela.'),
            camada('ui', ['infra', 'app'], 'Use useServicos(). Quem escolhe as peças é src/montagem.ts.'),
          ],
        },
      ],
    },
  },
  {
    files: ['src/dominio/**/*.ts', 'src/aplicacao/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-native', 'expo', 'expo-*', '@react-native*/*', 'zod'],
              message: 'Aqui só entra TypeScript puro.',
            },
          ],
        },
      ],
    },
  },
]);
```

## A última peça

```ts src/tarefa.ts
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { iniciar } from './montagem';

const ENTREGAR = 'entregar-cartas';

// Solto no arquivo: o sistema acorda o JavaScript sem tela nenhuma, e só este código roda.
TaskManager.defineTask(ENTREGAR, async () => {
  try {
    const { sincronizar } = await iniciar();
    await sincronizar();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function pedirTarefa() {
  const estado = await BackgroundTask.getStatusAsync();
  if (estado === BackgroundTask.BackgroundTaskStatus.Available) {
    await BackgroundTask.registerTaskAsync(ENTREGAR, { minimumInterval: 30 });
  }
}
```

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { Suspense, use, useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import { iniciar, quandoValerAPena } from '@/montagem';
import { pedirTarefa } from '@/tarefa';
import { ProvedorDeServicos } from '@/ui/servicos';

function Pronto() {
  const servicos = use(iniciar());

  useEffect(() => {
    void servicos.sincronizar();
    void pedirTarefa();
    return quandoValerAPena(() => void servicos.sincronizar());
  }, [servicos]);

  return (
    <ProvedorDeServicos servicos={servicos}>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Feirinha' }} />
        <Stack.Screen name="sacola" options={{ title: 'Sacola' }} />
        <Stack.Screen name="encomendas" options={{ title: 'Encomendas' }} />
      </Stack>
    </ProvedorDeServicos>
  );
}

export default function Moldura() {
  return (
    <Suspense fallback={<ActivityIndicator accessibilityLabel="Abrindo" style={{ flex: 1 }} />}>
      <Pronto />
    </Suspense>
  );
}
```

Importar a `tarefa` na rota raiz é o que registra o trabalho em segundo plano. Ela chama o mesmo `sincronizar` da tela. Se as duas rodarem juntas, o empréstimo com prazo evita a entrega dobrada.

## Antes de publicar

O comando `npm run conferir` roda tipos, ESLint, testes e o `expo export` para Android, que gerou um pacote de 3,5 MB. Ponha-o na [integração contínua](/conceitos/ci-cd-para-react-native). O resto é trabalho de gente:

- [ ] Fechar uma encomenda em modo avião, **encerrar** o aplicativo e religar a rede, em um Android e em um iPhone
- [ ] Repetir com o Wi-Fi de um lugar que pede para aceitar os termos
- [ ] Trocar a memória do servidor por um banco: baixar o estoque e guardar a resposta da chave na **mesma transação**
- [ ] Endereço do servidor em HTTPS, por [ambiente](/conceitos/ambientes-desenvolvimento-homologacao-e-producao-no-react-native)
- [ ] [Login](/conceitos/login-com-oauth-e-pkce-no-react-native): o servidor precisa saber de quem é a encomenda antes de cancelar
- [ ] Um alarme para cartas com mais de um dia na fila
- [ ] Apagar encomendas antigas do aparelho e chaves antigas do servidor

## Para ir além

1. Cancelar uma encomenda cuja carta **nunca saiu** ainda faz duas viagens. Risque as duas cartas no aparelho. Cuidado: só vale se ninguém estiver com ela.
2. Mostre “preços das 10h42” no alto do catálogo e avise quando passarem de um dia.
3. Segure os itens de uma proposta por quinze minutos no servidor, com prazo, do mesmo jeito que a carta é emprestada.

> [!nao] Esconder a falha com uma nova tentativa
>
> Quando um teste de fila falha às vezes, é tentador repetir até passar. Ali quase sempre há uma corrida de verdade, a mesma que alguém verá na feira. Fixe a semente e procure.

> [!atencao] O que ficou de fora
>
> Pagamento, login, fotos, aviso no celular quando a banca responde e encomenda separada por banca. E nada disto rodou em um celular: a tarefa em segundo plano, em especial, só teve os tipos conferidos.
