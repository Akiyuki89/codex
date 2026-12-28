> [!definicao]
>
> A thread do JavaScript faz **uma coisa por vez**. Enquanto ela soma cem mil vendas, nenhum toque é atendido. **Tirar o trabalho dela** é dividir em pedaços ou entregar a outra thread, para que os botões continuem vivos.

> [!analogia] O tapete na lavanderia
>
> Lavar o tapete na única pia da casa ocupa a pia a tarde toda. Ninguém bebe água, ninguém lava um prato. Você pode esfregar **um pedaço por vez** e liberar a pia nos intervalos. Ou mandar para a **lavanderia**, e ela avisa quando ficar pronto. Só que há a viagem: por um pano de prato, ela não compensa.

```animacao
lavanderia-rn
```

## O engano do async

```ts src/dominio/resumir-vendas.ts
export type Venda = { banca: string; centavos: number };

export function resumirVendas(vendas: readonly Venda[]): Record<string, number> {
  const total: Record<string, number> = {};
  for (const v of vendas) total[v.banca] = (total[v.banca] ?? 0) + v.centavos;
  return total;
}

export async function resumirComAsync(vendas: readonly Venda[]) {
  return resumirVendas(vendas);
}
```

O `async` parece resolver, mas a função roda **na mesma thread**, de uma vez. Ele serve para **esperar** algo que acontece fora, como a rede. A explicação da fila está em [event loop](/conceitos/event-loop).

## Primeiro: precisa ser aqui?

| Trabalho | Quem faz melhor |
| --- | --- |
| Somar vendas do mês | O servidor, que devolve o total |
| Filtrar e ordenar o que está guardado | O banco: [SQLite no Expo](/conceitos/sqlite-no-expo), com as funções `Async` |
| Reduzir uma foto | Módulo nativo: `expo-image-manipulator` |
| Calcular sobre dados que já estão na memória | Continue lendo |

## Fatiar

```ts src/desempenho/em-fatias.ts
const respirar = () => new Promise<void>((pronto) => setTimeout(pronto, 0));

export async function emFatias<T>(
  itens: readonly T[],
  tratar: (item: T) => void,
  { prazoMs = 8, sinal }: { prazoMs?: number; sinal?: AbortSignal } = {},
): Promise<void> {
  let inicio = performance.now();
  for (const item of itens) {
    if (performance.now() - inicio > prazoMs) {
      await respirar();
      sinal?.throwIfAborted();
      inicio = performance.now();
    }
    tratar(item);
  }
}
```

A cada 8 ms, o laço para e devolve a vez. O `setTimeout` com zero põe a continuação no fim da fila: toques que chegaram antes são atendidos antes. O `sinal` permite desistir se a pessoa sair da tela.

O prazo é em **tempo**, e não em quantidade. Cem itens podem levar 1 ms em um aparelho e 20 em outro.

Processamos 200 mil vendas no Node, com um trabalho extra por item, e medimos quanto tempo a thread ficou presa:

| | Tempo total | Maior trecho preso |
| --- | --- | --- |
| De uma vez | 116 ms | 116 ms |
| Em fatias de 8 ms | 139 ms | 12 ms |

Fatiar deixou o total **mais demorado**. E a espera de quem toca caiu de 116 para 12 ms. É essa a troca. O trecho passou dos 8 ms pedidos, porque o prazo é conferido entre um item e outro, e a volta também gasta tempo.

## Outra thread

O pacote `react-native-worklets`, que já vem com o Reanimated, cria uma thread com um JavaScript próprio:

```ts src/desempenho/resumo-em-outra-thread.ts
import { createWorkletRuntime, runOnRuntimeAsync } from 'react-native-worklets';
import type { Venda } from '../dominio/resumir-vendas';

const contas = createWorkletRuntime({ name: 'contas' });

export function resumirForaDaThread(vendas: Venda[]): Promise<Record<string, number>> {
  return runOnRuntimeAsync(
    contas,
    (lista: Venda[]) => {
      'worklet';
      const total: Record<string, number> = {};
      for (const v of lista) total[v.banca] = (total[v.banca] ?? 0) + v.centavos;
      return total;
    },
    vendas,
  );
}
```

A marca `'worklet'` avisa que a função vai viajar. O que ela é e o que pode usar está em [Reanimated e worklets](/conceitos/reanimated-e-worklets-no-react-native). O principal: lá não há React, nem o resto do seu código, nem as bibliotecas comuns. Só o que você levar.

Este trecho passou pela conferência de tipos. **Não o rodamos em um aparelho**, então não temos números dele.

## A viagem custa

Os dados são **copiados** para a outra thread, e o resultado volta por cópia. Copiar cem mil objetos leva tempo na thread que você queria livrar.

```ramos
Que caminho seguir
Conta que passa de 16 ms
├── O servidor ou o banco podem fazer? Eles fazem
├── Muitos dados e pouca conta por item: fatie
├── Poucos dados e muita conta: outra thread
└── Imagem, áudio, criptografia: módulo nativo
```

> [!sim] Diga que está trabalhando
>
> Mostre o progresso e deixe cancelar. Uma conta de dois segundos com barra e botão “Cancelar” incomoda menos que uma de meio segundo com a tela morta.

> [!atencao] Não é segundo plano
>
> Tudo isso vale com o aplicativo **aberto**. Se a pessoa sair, o sistema pode suspendê-lo no meio. Para trabalho com o aplicativo fechado, veja [tarefas em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native).
