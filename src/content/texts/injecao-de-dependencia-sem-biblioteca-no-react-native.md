> [!definicao]
>
> **Injeção de dependência** é entregar a uma peça aquilo de que ela precisa, em vez de deixar que ela mesma vá buscar. Em TypeScript não é preciso biblioteca: um **argumento** resolve. O lugar em que todas as peças se juntam é a **montagem**, que os livros chamam de *composition root*.

> [!analogia] O cirurgião e a instrumentadora
>
> O cirurgião estende a mão e diz “bisturi”. O bisturi **chega**. Ele não sai da sala para procurar na gaveta, nem escolhe a marca. Quem preparou a bandeja foi a equipe, antes. Se amanhã for um treino com boneco, a bandeja terá instrumentos de treino, e o gesto dele será o mesmo.

```animacao
bandeja-rn
```

## Buscar ou receber

```ts antes-e-depois.ts
// Busca sozinho: está amarrado à rede e ao relógio de verdade
export async function fechar() {
  const agora = new Date();
  await fetch('https://api.feirinha.app/encomendas', { method: 'POST' });
}

// Recebe: quem chama decide
export const fechar = (portas: Portas) => async () => {
  const agora = portas.agora();
  await portas.encomendas.enviar(/* … */);
};
```

O segundo é o formato do [caso de uso](/conceitos/entidades-e-casos-de-uso-no-react-native). Falta alguém preencher as `portas`.

## Os adaptadores

```ts src/encomendas/dados/sacola-no-aparelho.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { Portas } from '../aplicacao/fechar-encomenda';

const Itens = z.array(
  z.object({ produtoId: z.string(), nome: z.string(), centavos: z.number().int(), quantidade: z.number().int().positive() }),
);

export const sacolaNoAparelho: Portas['sacola'] = {
  async ler() {
    const texto = await AsyncStorage.getItem('sacola');
    return texto ? Itens.parse(JSON.parse(texto)) : [];
  },
  esvaziar: () => AsyncStorage.removeItem('sacola'),
};
```

```ts src/encomendas/dados/encomendas-pela-api.ts
import { certo, errado } from '@/comum/resultado';
import type { Portas } from '../aplicacao/fechar-encomenda';

export const encomendasPelaApi = (endereco: string): Portas['encomendas'] => ({
  async enviar(encomenda) {
    try {
      const resposta = await fetch(`${endereco}/encomendas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': encomenda.id },
        body: JSON.stringify(encomenda),
      });
      return resposta.ok ? certo(undefined) : errado({ tipo: 'servidor-recusou' });
    } catch {
      return errado({ tipo: 'sem-internet' });
    }
  },
});
```

`Portas['sacola']` pega só aquele pedaço do contrato. Se o contrato mudar, o TypeScript reclama aqui.

## A montagem

```ts src/montagem.ts
import { randomUUID } from 'expo-crypto';
import { fecharEncomenda } from '@/encomendas/aplicacao/fechar-encomenda';
import { encomendasPelaApi } from '@/encomendas/dados/encomendas-pela-api';
import { sacolaNoAparelho } from '@/encomendas/dados/sacola-no-aparelho';

export function montar(endereco: string) {
  return {
    fecharEncomenda: fecharEncomenda({
      sacola: sacolaNoAparelho,
      encomendas: encomendasPelaApi(endereco),
      agora: () => new Date(),
      novoId: randomUUID,
    }),
  };
}

export type Servicos = ReturnType<typeof montar>;
```

É o **único** arquivo que conhece todo mundo, e por isso o único que pode quebrar a [regra da dependência](/conceitos/a-regra-da-dependencia-no-react-native). Quer saber qual armazenamento o aplicativo usa? Está ali, em uma linha. O tipo `Servicos` nasce da própria função: serviço novo aparece no tipo sozinho.

## Levar até as telas

```tsx src/servicos.tsx
import { createContext, type ReactNode, use } from 'react';
import type { Servicos } from './montagem';

const Contexto = createContext<Servicos | null>(null);

export function ProvedorDeServicos({ servicos, children }: { servicos: Servicos; children: ReactNode }) {
  return <Contexto value={servicos}>{children}</Contexto>;
}

export function useServicos(): Servicos {
  const servicos = use(Contexto);
  if (!servicos) throw new Error('Falta o ProvedorDeServicos em volta desta tela.');
  return servicos;
}
```

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { montar } from '@/montagem';
import { ProvedorDeServicos } from '@/servicos';

const servicos = montar(process.env.EXPO_PUBLIC_API ?? 'https://api.feirinha.app');

export default function Moldura() {
  return (
    <ProvedorDeServicos servicos={servicos}>
      <Stack />
    </ProvedorDeServicos>
  );
}
```

`montar` é chamado **fora** do componente. Assim acontece uma vez, e o objeto não muda. O Context costuma levar fama de lento porque redesenha quem o lê [quando o valor muda](/conceitos/estado-local-e-context-no-react-native). Este nunca muda.

O arquivo só importa o **tipo** da montagem. Por isso o teste de uma tela não carrega a rede nem o armazenamento.

## No teste

```tsx o-teste-monta-outra-bandeja.tsx
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { certo } from '@/comum/resultado';
import type { Servicos } from '@/montagem';
import { ProvedorDeServicos } from '@/servicos';

const deMentira: Servicos = {
  fecharEncomenda: async (barraca) =>
    certo({ id: 'e1', barracaId: barraca.id, itens: [], totalEmCentavos: 1798, feitaEm: new Date(2026, 11, 28, 9) }),
};

export const desenhar = (tela: ReactElement, trocas: Partial<Servicos> = {}) =>
  render(<ProvedorDeServicos servicos={{ ...deMentira, ...trocas }}>{tela}</ProvedorDeServicos>);
```

Nenhum `jest.mock`. Cada teste troca só o que interessa, e o TypeScript confere se a peça de mentira tem o formato da de verdade.

## E as bibliotecas?

Ferramentas como InversifyJS e tsyringe montam as peças sozinhas, a partir de anotações nas classes. Ajudam quando há centenas de peças com ciclos de vida diferentes. Em um aplicativo, a lista costuma caber em uma tela do editor. Quem a escreve à mão ganha um arquivo que se **lê**, e um erro de compilação quando falta algo.

> [!nao] Importar a montagem de dentro de uma tela
>
> `import { servicos } from '@/montagem'` funciona e desfaz tudo: a tela volta a estar amarrada à rede. A tela só conhece `useServicos()`.

> [!atencao] Nem tudo precisa chegar pelo Context
>
> Uma função pura, como `totalEmCentavos`, se importa direto. Injete o que **toca o mundo de fora**: rede, disco, relógio, sensor. O resto é código comum.
