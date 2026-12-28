> [!definicao]
>
> **Tempo de abertura** é o intervalo entre o toque no ícone e o momento em que a pessoa **já pode usar** a primeira tela. Na abertura **a frio**, o aplicativo não estava na memória e tudo começa do zero.

> [!analogia] A loja que levanta a porta
>
> O dono chega e levanta a **porta de aço**. Quem passa já vê a vitrine, e isso segura o cliente na calçada. Mas a venda só começa com a luz acesa e o caixa ligado. Contar o estoque dos fundos pode esperar. O dono que conta o estoque **antes** de levantar a porta perde a freguesia da manhã.

```animacao
porta-de-aco-rn
```

## As etapas

**Do toque ao uso**

```fluxo
O sistema cria o processo | você quase não mexe
O pacote JavaScript carrega | depende do tamanho e do que roda nele
A primeira tela é desenhada | depende do que ela contém
Os dados chegam | depende da rede e do que está guardado
A pessoa pode tocar
```

| Tipo de abertura | O que já existe | Android considera lenta |
| --- | --- | --- |
| A frio | Nada | 5 segundos ou mais |
| Morna | O processo, sem a tela | 2 segundos ou mais |
| Quente | Tudo, só estava escondido | 1,5 segundo ou mais |

Esses são os limites do Android vitals, o painel do Google Play. São o ponto em que já está **ruim**, e não a meta. O Expo recomenda que a pessoa consiga tocar em menos de 3 segundos, contando a abertura a frio.

## O erro da fila

Na Feirinha, a abertura esperava três coisas, uma depois da outra:

```ts src/inicio/preparar-em-fila.ts
export type Tarefa = () => Promise<unknown>;

export async function prepararEmFila(tarefas: Tarefa[]): Promise<void> {
  for (const tarefa of tarefas) await tarefa();
}
```

Se elas levam 300, 400 e 200 ms, a soma é 900. Nenhuma depende da outra. Juntas, o tempo é o da **mais lenta**, 400:

```ts src/inicio/preparar.ts
import type { Tarefa } from './preparar-em-fila';

export async function preparar(tarefas: Tarefa[], limiteMs = 2000): Promise<'pronto' | 'limite'> {
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<'limite'>((resolver) => {
    relogio = setTimeout(() => resolver('limite'), limiteMs);
  });
  const todas = Promise.allSettled(tarefas.map((tarefa) => tarefa())).then(() => 'pronto' as const);

  const resultado = await Promise.race([todas, limite]);
  clearTimeout(relogio);
  return resultado;
}
```

- **`allSettled`** espera todas, mesmo que alguma falhe. Fonte que não carregou não pode impedir a venda.
- **O limite** solta a tela depois de 2 segundos, aconteça o que acontecer.

Os testes confirmam: 900 ms em fila, 400 juntas, e 2.000 quando uma nunca responde.

## A tela de abertura

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { preparar } from '../inicio/preparar';
import { abrirSacolaGuardada, lerSessao } from '../inicio/tarefas';

SplashScreen.preventAutoHideAsync();

export default function Raiz() {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    preparar([lerSessao, abrirSacolaGuardada]).then(() => setPronto(true));
  }, []);

  useEffect(() => {
    if (pronto) SplashScreen.hide();
  }, [pronto]);

  return pronto ? <Stack /> : null;
}
```

```ts src/inicio/tarefas.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export const lerSessao = () => SecureStore.getItemAsync('sessao');
export const abrirSacolaGuardada = () => AsyncStorage.getItem('sacola');
```

O `preventAutoHideAsync` segura a tela de abertura. O `hide` a solta. Repare no que **não** está na lista: o pedido das bancas ao servidor. Rede na tela de abertura faz o aplicativo parecer quebrado no metrô.

## O que vai para depois

| Tarefa | Quando |
| --- | --- |
| Ler a sessão, a sacola guardada | Antes da primeira tela |
| Buscar as bancas | Com a primeira tela já visível, mostrando as [guardadas](/conceitos/aplicativo-offline-primeiro-no-react-native) |
| Ligar estatísticas, preparar o mapa | Quando [sobrar tempo](/conceitos/adiar-o-que-nao-e-urgente-no-react-native) |
| Pedir permissão de notificação | Quando a pessoa precisar dela |

As fontes nem precisam entrar na conta: embutidas no aplicativo pelo plugin, já estão prontas. Veja [fontes e ícones](/conceitos/fontes-e-icones-no-react-native).

## Medir

No Android, com o aplicativo de produção instalado e o aparelho no cabo:

```bash
adb shell am force-stop br.com.exemplo.feirinha
adb shell am start -W -n br.com.exemplo.feirinha/.MainActivity
```

O primeiro comando encerra o aplicativo, para a abertura ser a frio. O segundo abre e responde com `TotalTime`, em milissegundos. Esse tempo termina no **primeiro quadro**, que pode ser só a tela de abertura. Para saber quando deu para **tocar**, é preciso avisar pelo código, como em [performance nos aparelhos dos usuários](/conceitos/performance-nos-aparelhos-dos-usuarios-no-react-native).

No iPhone, use o modelo App Launch do Instruments. Não executamos esses comandos: aqui não há aparelho.

> [!sim] Mostre o esqueleto cedo
>
> Uma tela com as formas do conteúdo, em meio segundo, parece mais rápida do que o conteúdo pronto depois de dois segundos olhando para o ícone.

> [!atencao] Aumentar a tela de abertura não é solução
>
> Uma animação bonita de dois segundos soma dois segundos em **toda** abertura. Na décima vez do dia, ninguém mais acha bonita.
