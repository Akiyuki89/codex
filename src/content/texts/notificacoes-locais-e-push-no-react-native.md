> [!definicao]
>
> Uma **notificação** é um aviso que o **sistema** mostra, com o aplicativo aberto ou não. A **local** é marcada pelo próprio aplicativo, no aparelho. A **push** sai do seu servidor. Na tela, as duas são iguais.

> [!analogia] O despertador e o carteiro
>
> O **despertador** é seu. Você marca a hora, e ele toca até sem internet, mas só sabe o que você já sabia ontem. O **carteiro** traz novidade de fora. Para isso, ele precisa do seu **endereço**, e quem carrega as cartas é o **correio**, e não o remetente. Você muda de casa, o endereço muda, e a carta antiga não chega.

```animacao
despertador-e-carteiro-rn
```

## Qual usar

| Situação | Tipo |
| --- | --- |
| “Sua retirada é daqui a uma hora” | Local: a hora já é conhecida |
| “A Dona Cida separou o seu pedido” | Push: só o servidor sabe |
| Lembrete diário | Local |
| Mensagem nova | Push |

A local funciona no Expo Go. A **push** pede um [development build](/conceitos/expo-go-e-development-build).

## O despertador

```ts src/lembrete.ts
import * as Notifications from 'expo-notifications';

const HORA = 60 * 60_000;

export async function lembrarRetirada(pedido: { id: number; barraca: string; retirada: Date }) {
  const quando = new Date(pedido.retirada.getTime() - HORA);
  if (quando.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    identifier: `retirada-${pedido.id}`,
    content: {
      title: 'Sua retirada é daqui a uma hora',
      body: pedido.barraca,
      data: { url: `/pedidos/${pedido.id}` },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: quando, channelId: 'pedidos' },
  });
}

export const esquecerRetirada = (id: number) => Notifications.cancelScheduledNotificationAsync(`retirada-${id}`);
```

- Com um **`identifier` seu**, marcar de novo troca o anterior, em vez de tocar duas vezes. E, se o pedido for cancelado, você sabe o que desmarcar.
- No Android, a hora é **aproximada**: o sistema junta os alarmes para poupar bateria. Exata, só com uma permissão à parte, para despertador e agenda.
- O iPhone guarda **64** agendadas por aplicativo. Marque as próximas, e não o ano todo.

## O caminho do carteiro

1. O aparelho recebe um endereço, o **token**, e o aplicativo o manda ao seu servidor.
2. O seu servidor manda a mensagem ao **serviço de push do Expo**.
3. Ele repassa à **Apple** (APNs) ou ao **Google** (FCM).
4. Eles acordam o celular.

```ts src/registrar-push.ts
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function registrarPush(guardar: (token: string) => Promise<void>) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('pedidos', {
      name: 'Meus pedidos',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;

  const projectId: unknown = Constants.expoConfig?.extra?.eas?.projectId;
  if (typeof projectId !== 'string') throw new Error('Falta o projectId no app.json');

  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  await guardar(data);
  return true;
}
```

A **ordem** importa. Do Android 13 em diante, a janela da permissão só aparece depois que existe um **canal**.

O canal é uma categoria que a pessoa controla nas configurações: ela pode calar “Promoções” e manter “Meus pedidos”. Tudo em um canal só, e ela cala tudo. A importância de um canal já criado não muda mais pelo código.

Chame isso a **cada abertura** com a pessoa logada, porque o token muda. E apague-o do servidor no logout, ou o próximo dono da sessão recebe os avisos do anterior.

## Do lado do servidor

```ts servidor/avisar.ts
type Aviso = { to: string; title: string; body: string; channelId: string; data: { url: string } };
type Bilhete = { status: 'ok'; id: string } | { status: 'error'; message: string; details?: { error?: string } };

export async function avisar(avisos: Aviso[], esquecerToken: (token: string) => Promise<void>) {
  const recibos: string[] = [];

  for (let i = 0; i < avisos.length; i += 100) {
    const lote = avisos.slice(i, i + 100);
    const resposta = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` },
      body: JSON.stringify(lote),
    });
    if (!resposta.ok) throw new Error(`O serviço de push respondeu ${resposta.status}`);

    const { data } = (await resposta.json()) as { data: Bilhete[] };
    for (const [posicao, bilhete] of data.entries()) {
      const aviso = lote[posicao];
      if (bilhete.status === 'ok') recibos.push(bilhete.id);
      else if (bilhete.details?.error === 'DeviceNotRegistered' && aviso) await esquecerToken(aviso.to);
    }
  }
  return recibos;
}
```

- Até **100** por pedido, e 600 por segundo.
- O “ok” quer dizer que o Expo **recebeu**, e não que chegou. Uns 15 minutos depois, consulte os **recibos** com os `id` guardados: é lá que aparecem os erros da Apple e do Google.
- **`DeviceNotRegistered`**: a pessoa desinstalou. Apague o token.
- Ligue no painel do Expo a exigência do **token de acesso**. Sem ela, quem descobrir o endereço de alguém manda aviso no seu nome.

## Quando a pessoa toca

São dois momentos: o aplicativo **aberto**, em que chega um evento, e o **fechado**, em que o toque foi o que o abriu.

```tsx src/use-abrir-pelo-aviso.ts
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';

function abrir(resposta: Notifications.NotificationResponse) {
  const url = resposta.notification.request.content.data?.url;
  if (typeof url !== 'string' || !/^\/pedidos\/\d+$/.test(url)) return;
  Notifications.clearLastNotificationResponse();
  router.push(url as Href);
}

export function useAbrirPeloAviso() {
  useEffect(() => {
    const anterior = Notifications.getLastNotificationResponse();
    if (anterior) abrir(anterior);

    const escuta = Notifications.addNotificationResponseReceivedListener(abrir);
    return () => escuta.remove();
  }, []);
}
```

Use no layout da raiz, **dentro** da parte que exige [login](/conceitos/rotas-protegidas-por-login-no-react-native). Sem o `clearLast…`, a mesma tela abriria de novo mais tarde.

Com o aplicativo **na frente**, o aviso aparece também, desde o Expo 58. Para esconder o da conversa que já está aberta, decida em `setNotificationHandler`.

## O que pode falhar

O celular desligado, sem rede, em economia de energia, com um fabricante que mata tudo. O push é um **toque no ombro**, e não um transporte de dados. O estado certo continua no servidor, e a tela o busca ao abrir.

> [!nao] Dado sensível no texto
>
> Ele aparece na **tela bloqueada**, à vista de quem estiver perto, e passa por outras empresas. “Seu exame chegou”, e não o resultado.

> [!nao] Pedir na primeira abertura
>
> Peça quando a pessoa fizer o **primeiro pedido**: “Quer saber quando estiver pronto?”. Aí ela quer.

> [!atencao] O silêncio de quem se cansou
>
> Um aviso inútil por dia, e em uma semana a pessoa desliga tudo, inclusive o do pedido dela. Para cada aviso, pergunte: “ela agradeceria se um amigo ligasse para dizer isso?”.
