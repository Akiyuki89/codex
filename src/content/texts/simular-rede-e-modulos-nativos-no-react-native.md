> [!definicao]
>
> **Simular** (em inglês, *mock*) é pôr no lugar de uma peça difícil outra que **finge** ser ela: um servidor que responde o que você mandar, um GPS que está sempre em São Paulo. O teste fica rápido, igual todas as vezes e capaz de provocar falhas que na vida real são raras.

> [!analogia] O dublê da cena perigosa
>
> O ator fala, chora e sorri. Na hora de pular do prédio, entra o **dublê**. Ele usa a mesma roupa e tem a mesma altura, porque o público não pode notar. Só que ninguém chama dublê para a cena do café: ali se quer o ator. Troque só o que é perigoso, caro ou imprevisível. E escolha um dublê parecido: se ele for vinte centímetros mais alto, a cena não vale.

```animacao
duble-rn
```

## Escolha o ponto da troca

| Você quer testar | Troque | Com |
| --- | --- | --- |
| Uma regra ou caso de uso | A [porta](/conceitos/portas-e-adaptadores-no-celular-no-react-native) | Um objeto comum |
| O código que fala com a API | O **servidor** | MSW |
| O código que fala com o aparelho | O **pacote** nativo | `jest.mock` |

A primeira linha não pede ferramenta nenhuma. Se a tela recebe os serviços por [injeção](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native), o dublê é `{ agora: async () => ({ tipo: 'sem-permissao' }) }`. Este artigo cuida das outras duas: os **adaptadores**, que tocam o mundo de fora.

## A rede, com o MSW

O **MSW** (*Mock Service Worker*) intercepta o pedido no caminho. O seu código chama o `fetch` de sempre, com endereço, cabeçalho e corpo. Quem responde é o teste.

```bash
npm install --save-dev msw
```

```ts src/encomendas/dados/encomendas-pela-api.rede.test.ts
import { http, HttpResponse } from 'msw/http';
import { setupServer } from 'msw/node';
import { encomendasPelaApi } from '@/encomendas/dados/encomendas-pela-api';

const API = 'https://api.feirinha.app';
const encomenda = { id: 'e1', barracaId: '7', itens: [], totalEmCentavos: 1798, feitaEm: new Date(0) };
const servidor = setupServer();

beforeAll(() => servidor.listen({ onUnhandledFrame: 'error' }));
afterEach(() => servidor.resetHandlers());
afterAll(() => servidor.close());

test('manda o id como chave, para o servidor não repetir a encomenda', async () => {
  let chave: string | null = null;
  servidor.use(
    http.post(`${API}/encomendas`, ({ request }) => {
      chave = request.headers.get('Idempotency-Key');
      return new HttpResponse(null, { status: 201 });
    }),
  );

  expect(await encomendasPelaApi(API).enviar(encomenda)).toEqual({ ok: true, valor: undefined });
  expect(chave).toBe('e1');
});

test('servidor com problema não vira “sem internet”', async () => {
  servidor.use(http.post(`${API}/encomendas`, () => new HttpResponse(null, { status: 503 })));
  expect(await encomendasPelaApi(API).enviar(encomenda)).toEqual({ ok: false, erro: { tipo: 'servidor-recusou' } });
});

test('queda da rede vira “sem internet”', async () => {
  servidor.use(http.post(`${API}/encomendas`, () => HttpResponse.error()));
  expect(await encomendasPelaApi(API).enviar(encomenda)).toEqual({ ok: false, erro: { tipo: 'sem-internet' } });
});
```

O adaptador testado é o da [injeção de dependência](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native), sem mudar uma letra. Repare em três coisas:

- **`onUnhandledFrame: 'error'`** faz falhar qualquer pedido que você não previu. Sem isso, um teste pode chamar a internet de verdade.
- **`resetHandlers`** limpa as respostas entre os testes. Um não contamina o outro.
- **`HttpResponse.error()`** imita a rede cair. É diferente de responder 503: no primeiro caso ninguém atendeu, no segundo atenderam e disseram não.

```text Saída
PASS rede src/encomendas/dados/encomendas-pela-api.rede.test.ts
  ✓ manda o id como chave, para o servidor não repetir a encomenda
  ✓ servidor com problema não vira “sem internet”
  ✓ queda da rede vira “sem internet”
```

## Dois ambientes no mesmo Jest

O arquivo acima termina em `.rede.test.ts` por um motivo. O `jest-expo` troca o `fetch` e o `Response` do Node por versões do React Native, e com isso as respostas do MSW 3 chegavam sem `status` aos nossos testes. O adaptador só usa `fetch`, então roda em um Node comum. O Jest aceita os dois mundos lado a lado:

```js jest.config.js
module.exports = {
  projects: [
    {
      displayName: 'aplicativo',
      preset: 'jest-expo',
      testPathIgnorePatterns: ['/node_modules/', '\\.rede\\.test\\.ts$'],
    },
    {
      displayName: 'rede',
      testEnvironment: 'node',
      testMatch: ['**/*.rede.test.ts'],
      transform: { '\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }] },
      moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
    },
  ],
};
```

O MSW 3 é publicado só como **módulo novo** (ESM, o formato com `import`). Para o Jest 30 carregá-lo, ligue a opção do Node no script:

```json package.json (trecho)
{
  "scripts": { "test": "NODE_OPTIONS=--experimental-vm-modules jest" }
}
```

Exemplos da versão 2 importam de `'msw'` e usam `onUnhandledRequest`. Na 3, é `'msw/http'` e `onUnhandledFrame`.

## Por que não trocar o `fetch` direto

```ts troca-do-fetch.ts
globalThis.fetch = jest.fn(async () => ({ ok: true }));
```

Uma linha, e resolve casos pequenos. O problema é o que ela **não** confere: o endereço pode estar errado, o corpo pode ser inválido, o método pode ser `GET`. O dublê diz sim para tudo. Com o MSW, um `POST` em `/encomenda`, sem o “s”, não encontra resposta, e o teste falha.

## O aparelho, com o `jest.mock`

Um **módulo nativo** é a parte escrita em Kotlin ou Swift. No Jest ela não existe, e a falta aparece de dois jeitos. Nos pacotes da Expo que testamos, de localização, bateria e cofre, o `jest-expo` põe um dublê que devolve `undefined` e não reclama. Nos pacotes de fora, o teste quebra na importação, cada um com a sua mensagem: `NativeModule: AsyncStorage is null`, por exemplo. Nos dois casos, quem decide a resposta é você:

```ts src/barracas/dados/onde-estou-pelo-gps.test.ts
import * as Location from 'expo-location';
import { ondeEstouPeloGps } from '@/barracas/dados/onde-estou-pelo-gps';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(async () => null),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));

const permissao = jest.mocked(Location.requestForegroundPermissionsAsync);
const posicao = jest.mocked(Location.getCurrentPositionAsync);

const permitir = (granted: boolean) =>
  permissao.mockResolvedValue({ granted, canAskAgain: true, expires: 'never', status: (granted ? 'granted' : 'denied') as Location.PermissionStatus });

test('com permissão, devolve o ponto', async () => {
  permitir(true);
  posicao.mockResolvedValue({ coords: { latitude: -23.55, longitude: -46.63 } } as Location.LocationObject);
  expect(await ondeEstouPeloGps.agora()).toEqual({ tipo: 'achada', ponto: { latitude: -23.55, longitude: -46.63 } });
});

test('GPS desligado não derruba o aplicativo', async () => {
  permitir(true);
  posicao.mockRejectedValue(new Error('Location provider is unavailable'));
  expect(await ondeEstouPeloGps.agora()).toEqual({ tipo: 'indisponivel' });
});

test('sem permissão, nem pergunta a posição', async () => {
  permitir(false);
  posicao.mockClear();
  expect(await ondeEstouPeloGps.agora()).toEqual({ tipo: 'sem-permissao' });
  expect(posicao).not.toHaveBeenCalled();
});
```

O `jest.mock` sobe para o topo do arquivo antes de tudo rodar, mesmo que você o escreva embaixo. Por isso a função dele não enxerga as suas variáveis, com uma exceção: as que começam com `mock`, como `mockDisco`.

`jest.mocked` não muda nada ao rodar. Só conta ao TypeScript que a função agora aceita `mockResolvedValue`.

## O dublê precisa parecer com o ator

Um dublê escrito à mão envelhece. O pacote muda o nome de um campo, o dublê continua com o antigo, e os testes seguem verdes com o aplicativo quebrado. Três defesas:

- Deixe o **TypeScript** conferir o formato. No exemplo, o `as` em `{ coords } as LocationObject` desliga essa conferência; use pouco.
- Passe o dublê e o adaptador real pelo mesmo [teste de contrato](/conceitos/portas-e-adaptadores-no-celular-no-react-native).
- Mantenha um [caminho completo](/conceitos/testes-de-ponta-a-ponta-com-maestro-no-react-native) que use a peça de verdade.

> [!nao] Simular o seu próprio código
>
> `jest.mock('./fechar-encomenda')` para testar a tela que o usa. Agora o teste prova que o dublê funciona. Troque nas **bordas**, onde o seu código termina e o mundo começa.

> [!atencao] Ensaie o dia ruim
>
> A maioria dos dublês responde certo e na hora. Na feira, o servidor demora, devolve metade e cai no meio. Para cada adaptador, escreva ao menos um teste de recusa e um de queda. São eles que justificam ter um dublê.
