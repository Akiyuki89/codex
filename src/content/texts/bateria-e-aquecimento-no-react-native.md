> [!definicao]
>
> Um aplicativo gasta bateria quando **mantém peças acordadas**: processador, rádio, GPS, tela. O gasto vira **calor**, e o sistema responde ao calor **reduzindo a velocidade**. Economizar bateria também deixa o aplicativo mais rápido.

> [!analogia] O forno ligado para um biscoito
>
> Assar um biscoito gasta pouco. Caro é **esquentar o forno**. Quem assa um biscoito a cada dez minutos deixa o forno quente a tarde inteira, e a cozinha vira uma sauna. Quem junta a massa faz **uma fornada** e desliga. Com a rede do celular é igual: caro é acordar o rádio.

```animacao
forno-rn
```

## Quem gasta

| Peça | Gasta quando | O que fazer |
| --- | --- | --- |
| Rádio da rede | Acorda para cada pedido | Juntar pedidos |
| GPS | Precisão alta, sem parar | Precisão menor, parar cedo |
| Processador | Laços, animação sem fim | Parar o que ninguém vê |
| Tela | Brilho, tela sempre acesa | Não impedir o descanso sem motivo |

## O relógio que não para

A Feirinha confere o pedido a cada 10 segundos. A pessoa guarda o celular no bolso, e isso não precisa continuar. Este hook respeita três situações:

```ts src/energia/use-conferencia.ts
import { useLowPowerMode } from 'expo-battery';
import { useEffect, useEffectEvent, useState } from 'react';
import { AppState } from 'react-native';

export function useConferencia(conferir: () => void, intervaloMs = 10_000): void {
  const economia = useLowPowerMode();
  const [visivel, setVisivel] = useState(AppState.currentState === 'active');
  const aoVencer = useEffectEvent(conferir);

  useEffect(() => {
    const inscricao = AppState.addEventListener('change', (e) => setVisivel(e === 'active'));
    return () => inscricao.remove();
  }, []);

  useEffect(() => {
    if (!visivel) return;
    aoVencer();
    const relogio = setInterval(aoVencer, economia ? intervaloMs * 6 : intervaloMs);
    return () => clearInterval(relogio);
  }, [visivel, economia, intervaloMs]);
}
```

- **Escondido**, para.
- **De volta**, confere na hora e recomeça.
- **Em economia de energia**, passa de 10 segundos para um minuto.

O `useLowPowerMode` vem do `expo-battery` e avisa quando a pessoa liga a economia. O `useEffectEvent` deixa o relógio chamar sempre a versão mais nova de `conferir`, sem recomeçar a contagem.

Melhor ainda que conferir é **ser avisado**: uma [notificação](/conceitos/notificacoes-locais-e-push-no-react-native) quando o pedido sai custa um acordar, e não centenas.

## Localização na medida

```ts src/energia/onde-estou.ts
import * as Location from 'expo-location';

export async function bancasPorPerto(): Promise<{ lat: number; lng: number }> {
  const posicao = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return { lat: posicao.coords.latitude, lng: posicao.coords.longitude };
}
```

Para achar a feira do bairro, `Balanced` serve. A precisão mais alta é para quem navega rua a rua. Peça **uma vez** em vez de acompanhar, quando uma vez basta. O acompanhamento contínuo está em [localização em segundo plano](/conceitos/localizacao-em-segundo-plano-no-react-native).

## A tela acesa

O `useKeepAwake`, do `expo-keep-awake`, impede a tela de apagar. Faz sentido em uma receita ou em um código de retirada no balcão. Use **só naquela tela**: o hook solta sozinho quando ela sai.

## Trabalhar escondido

No Android, um aplicativo pode segurar o processador acordado com um *wake lock*. O Google Play mede isso. Se a soma passa de **2 horas em 24**, com o aplicativo escondido, o uso é considerado excessivo. Acima de **5% das sessões** em 28 dias, o aplicativo pode perder destaque na loja.

Em geral, não é você quem cria o *wake lock*, e sim uma biblioteca. Prefira as [tarefas em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native) do sistema, que juntam o trabalho de vários aplicativos em uma fornada só.

## Quando esquenta

O sistema reduz a velocidade do processador para esfriar. A mesma tela que rodava lisa passa a engasgar, e nada mudou no seu código. Por isso:

- Meça também depois de **10 minutos** de uso, com o aparelho morno.
- Pare animações decorativas quando não estiverem à vista.
- No modo economia, corte o enfeite primeiro.

O React Native não informa a temperatura. Se você precisa dela, o exemplo do [módulo nativo com Expo Modules](/conceitos/modulos-nativos-com-expo-modules) lê justamente o estado de calor do aparelho.

## Medir

No Android, `Configurações › Bateria` mostra o consumo por aplicativo, e o Android Studio traz a energia por peça. No iPhone, a tela de bateria separa o uso **com** e **sem** a tela aberta. Esse segundo número é o que costuma assustar. Não medimos consumo aqui: só dá para medir em aparelho.

> [!sim] Junte e adie
>
> Estatísticas, fotos para enviar, registros. Guarde e mande de uma vez, de preferência no Wi-Fi e carregando. É a fornada.

> [!atencao] O usuário culpa quem está no topo
>
> Ninguém lê gráfico de *wake lock*. A pessoa abre a lista de bateria, vê o nome do seu aplicativo em primeiro e o apaga. O gasto escondido custa mais caro que a tela lenta.
