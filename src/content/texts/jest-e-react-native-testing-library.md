> [!definicao]
>
> O **Jest** é o programa que acha os arquivos de teste, roda cada um e mostra o que falhou. A **React Native Testing Library** (RNTL) desenha um componente **na memória** e dá ferramentas para achar botões, tocar e ler textos. Juntos, testam a tela sem abrir emulador.

> [!analogia] O cliente misterioso
>
> A rede de lojas contrata alguém para se passar por cliente. Ele entra, procura a placa “Caixa”, pede, paga e anota. Não olha o estoque nem pergunta qual sistema a loja usa. Só relata **o que um cliente veria**. Se a loja trocar as prateleiras de lugar, o relatório continua valendo. Se a placa “Caixa” sumir, ele avisa na hora.

```animacao
misterioso-rn
```

## Instalar

```bash
npx expo install jest-expo jest @types/jest @testing-library/react-native --dev
```

```json package.json (trecho)
{
  "scripts": { "test": "jest --watch" },
  "jest": { "preset": "jest-expo" }
}
```

O **preset** é um pacote de configurações prontas. O `jest-expo` ensina o Jest a ler TypeScript e troca as partes nativas do Expo por peças de mentira. No SDK 58, ele pede o Jest 30.

## O componente

Uma linha da sacola, com dois botões:

```tsx src/sacola/tela/linha-da-sacola.tsx
import { Pressable, Text, View } from 'react-native';

type Props = { nome: string; quantidade: number; aoMudar: (quantidade: number) => void };

export function LinhaDaSacola({ nome, quantidade, aoMudar }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Text style={{ flex: 1 }}>{nome}</Text>
      <Pressable role="button" aria-label={`Tirar ${nome}`} disabled={quantidade === 0} onPress={() => aoMudar(quantidade - 1)}>
        <Text>−</Text>
      </Pressable>
      <Text>{quantidade}</Text>
      <Pressable role="button" aria-label={`Pôr ${nome}`} onPress={() => aoMudar(quantidade + 1)}>
        <Text>+</Text>
      </Pressable>
    </View>
  );
}
```

## O teste

```tsx src/sacola/tela/linha-da-sacola.test.tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import { LinhaDaSacola } from './linha-da-sacola';

jest.useFakeTimers();

test('pôr avisa a quantidade nova', async () => {
  const aoMudar = jest.fn();
  await render(<LinhaDaSacola nome="Uva" quantidade={2} aoMudar={aoMudar} />);

  await userEvent.setup().press(screen.getByRole('button', { name: 'Pôr Uva' }));

  expect(aoMudar).toHaveBeenCalledWith(3);
});

test('com zero, não dá para tirar', async () => {
  await render(<LinhaDaSacola nome="Uva" quantidade={0} aoMudar={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Tirar Uva' })).toBeDisabled();
});
```

São sempre três passos: **preparar** (`render`), **agir** (`press`) e **conferir** (`expect`).

- `render` desenha. Na versão 14 da biblioteca ele devolve uma promessa, então leva `await`.
- `screen` é a tela desenhada, onde você procura as coisas.
- `userEvent` imita a pessoa: encosta o dedo, segura um instante e solta. O `press` leva pelo menos 130 ms, como no aparelho.
- `jest.useFakeTimers()` troca o relógio por um de mentira. Os 130 ms passam na hora: aqui, o primeiro teste levou 155 ms com o relógio real e 10 ms com o de mentira.
- `jest.fn()` é uma função que anota como foi chamada.

## Como procurar

| Ordem | Busca | Exemplo |
| --- | --- | --- |
| 1 | Papel e nome | `getByRole('button', { name: 'Pôr Uva' })` |
| 2 | Rótulo do campo | `getByLabelText('Telefone')` |
| 3 | Texto na tela | `getByText('Sacola vazia')` |
| 4 | Etiqueta escondida | `getByTestId('mapa')` |

O papel e o nome são os mesmos que o leitor de tela anuncia. Se `getByRole` não acha o seu botão, quem usa [leitor de tela](/conceitos/acessibilidade-no-react-native) também não acha. O teste acabou de fazer uma segunda conferência de graça.

O começo da palavra também importa:

| Começo | Se não achar | Para |
| --- | --- | --- |
| `getBy` | Falha na hora | O que já está na tela |
| `queryBy` | Devolve `null` | Provar que **não** está |
| `findBy` | Espera até 1 segundo, depois falha | O que vai aparecer |

## Quando falha

Trocamos o nome no teste para `'Adicionar Uva'`:

```text Saída (encurtada)
  ● pôr avisa a quantidade nova

    Unable to find an element with role: button, name: Adicionar Uva

    <View>
      <Text>
        Uva
      </Text>
      …
      <View
        accessibilityLabel="Pôr Uva"
        accessible={true}
        role="button"
      >
        <Text>
          +
        </Text>
      </View>
    </View>
```

A mensagem traz a tela inteira como a biblioteca a vê. O `aria-label` aparece com o nome antigo, `accessibilityLabel`: “Pôr Uva”. O defeito costuma estar ali, à vista.

## O que demora

```tsx src/barracas/tela/lista-de-barracas.tsx
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

export function ListaDeBarracas({ buscar }: { buscar: () => Promise<string[]> }) {
  const [nomes, setNomes] = useState<string[] | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    buscar().then(setNomes, () => setFalhou(true));
  }, [buscar]);

  if (falhou) return <Text role="alert">Não deu para buscar as barracas.</Text>;
  if (!nomes) return <Text>Carregando…</Text>;
  return nomes.map((nome) => <Text key={nome}>{nome}</Text>);
}
```

```tsx src/barracas/tela/lista-de-barracas.test.tsx
import { render, screen } from '@testing-library/react-native';
import { ListaDeBarracas } from './lista-de-barracas';

test('mostra as barracas quando chegam', async () => {
  const buscar = async () => ['Banca da Zuleide'];
  await render(<ListaDeBarracas buscar={buscar} />);

  expect(await screen.findByText('Banca da Zuleide')).toBeOnTheScreen();
  expect(screen.queryByText('Carregando…')).not.toBeOnTheScreen();
});

test('avisa quando a busca falha', async () => {
  const buscar = async () => Promise.reject(new Error('sem rede'));
  await render(<ListaDeBarracas buscar={buscar} />);
  expect(await screen.findByRole('alert')).toHaveTextContent(/Não deu/);
});
```

O segundo teste é o mais valioso dos dois. Ninguém desliga a internet para conferir a tela de erro toda semana. O teste desliga.

## O que este teste não vê

Não há celular. O Jest não calcula posições, não carrega código nativo e não sabe se o botão ficou **atrás** do teclado. Um texto branco sobre fundo branco passa. Para isso existem os [testes visuais](/conceitos/testes-visuais-no-react-native) e os [caminhos completos](/conceitos/testes-de-ponta-a-ponta-com-maestro-no-react-native).

> [!nao] Esquecer o `await`
>
> `userEvent.press(botao)` sem `await` devolve uma promessa e segue. O `expect` roda **antes** do toque e falha com cara de defeito. A regra `@typescript-eslint/no-floating-promises` do ESLint acusa isso.

> [!atencao] Vindo da versão 13 ou anterior
>
> Na 14, `render`, `renderHook`, `fireEvent` e `act` passaram a devolver promessa, e as buscas `UNSAFE_…` saíram. A biblioteca publica um conversor: `npx codemod@latest rntl-v14-async-functions --target ./src`. Exemplos antigos da internet, sem `await`, ainda são a maioria.
