> [!definicao]
>
> A **localização em segundo plano** continua chegando com a tela apagada. Há dois jeitos: a **rota**, que recebe posição atrás de posição, e a **cerca**, ou *geofencing*, em que o sistema só avisa quando a pessoa **entra** ou **sai** de um círculo.

> [!analogia] A ronda do vigia noturno
>
> O condomínio pode pedir ao vigia **a ronda inteira**: a cada minuto, anotar onde está. Ele não descansa, e a lanterna acaba. Ou instala um **sino em cada portão**: ninguém anota nada, e o sino toca quando alguém passa. Na ronda, o vigia usa um **colete refletivo**, para todo mundo saber que ele está ali. Vigiar escondido não é permitido.

```animacao
ronda-do-vigia-rn
```

## Rota ou cerca

| | Cerca | Rota |
| --- | --- | --- |
| Você recebe | “Entrou”, “saiu” | Muitos pontos |
| Bateria | Pouca | Muita |
| Serve para | “Você está perto da feira” | Entrega ao vivo, corrida |
| Limite | 20 no iPhone, 100 no Android | Nenhum, só o custo |

Se a cerca resolve, pare nela.

## As permissões, em duas etapas

```ts src/permissao-sempre.ts
import * as Location from 'expo-location';

export type Acesso = 'nenhum' | 'usando' | 'sempre';

export async function pedirSempre(explicar: () => Promise<boolean>): Promise<Acesso> {
  const usando = await Location.requestForegroundPermissionsAsync();
  if (!usando.granted) return 'nenhum';

  const atual = await Location.getBackgroundPermissionsAsync();
  if (atual.granted) return 'sempre';
  if (!(await explicar())) return 'usando';

  const sempre = await Location.requestBackgroundPermissionsAsync();
  return sempre.granted ? 'sempre' : 'usando';
}
```

O “sempre” vem **depois** do “durante o uso”, e com uma tela sua no meio, dizendo o que é coletado e para quê. O Google **exige** essa tela. No Android 11 em diante, o pedido leva a pessoa às configurações, em vez de abrir uma janela.

O resultado “usando” é comum. O aplicativo precisa funcionar assim.

No iPhone, quem tocou em “Permitir uma vez” não vê a segunda pergunta: ela falha calada.

## A cerca

```ts src/cerca-da-feira.ts
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

const CERCA = 'chegou-na-feira';
type Evento = { eventType: Location.GeofencingEventType; region: Location.LocationRegion };

TaskManager.defineTask<Evento>(CERCA, async ({ data, error }) => {
  if (error || data.eventType !== Location.GeofencingEventType.Enter) return;
  await Notifications.scheduleNotificationAsync({
    identifier: `perto-${data.region.identifier}`,
    content: { title: 'Você está perto da feira', body: 'Seu pedido está separado.' },
    trigger: null,
  });
});

export async function vigiarFeiras(feiras: { id: string; latitude: number; longitude: number }[]) {
  await Location.startGeofencingAsync(
    CERCA,
    feiras.slice(0, 20).map(({ id, latitude, longitude }) => ({
      identifier: id,
      latitude,
      longitude,
      radius: 200,
      notifyOnExit: false,
    })),
  );
}
```

- O `defineTask` fica **solto no arquivo**, como em toda [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-react-native).
- Raio menor que uns **100 metros** erra muito, porque a posição já vem com essa margem.
- O aviso pode demorar alguns minutos.
- Tem mais de 20 feiras? Vigie as mais próximas e troque a lista quando a pessoa andar.

## A rota

Para o entregador da Feirinha, com o pedido no banco da moto:

```json app.json (dentro de expo)
{
  "plugins": [
    [
      "expo-location",
      {
        "locationAlwaysAndWhenInUsePermission": "Com a entrega em andamento, o comprador vê onde você está.",
        "isIosBackgroundLocationEnabled": true,
        "isAndroidBackgroundLocationEnabled": true,
        "isAndroidForegroundServiceEnabled": true
      }
    ]
  ]
}
```

```ts src/rota-da-entrega.ts
import * as Location from 'expo-location';
import { openDatabaseAsync } from 'expo-sqlite';
import * as TaskManager from 'expo-task-manager';

const ROTA = 'rota-da-entrega';

TaskManager.defineTask<{ locations: Location.LocationObject[] }>(ROTA, async ({ data, error }) => {
  if (error) return;
  const db = await openDatabaseAsync('feirinha.db');
  for (const { coords, timestamp } of data.locations) {
    await db.runAsync(
      'INSERT OR IGNORE INTO rota (quando, latitude, longitude, erro) VALUES (?, ?, ?, ?)',
      timestamp,
      coords.latitude,
      coords.longitude,
      coords.accuracy,
    );
  }
});

export const comecarEntrega = () =>
  Location.startLocationUpdatesAsync(ROTA, {
    accuracy: Location.Accuracy.High,
    distanceInterval: 30,
    deferredUpdatesInterval: 30_000,
    activityType: Location.ActivityType.AutomotiveNavigation,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'Entrega em andamento',
      notificationBody: 'O comprador acompanha a sua posição.',
    },
  });

export async function terminarEntrega() {
  if (await Location.hasStartedLocationUpdatesAsync(ROTA)) await Location.stopLocationUpdatesAsync(ROTA);
}
```

- O **`foregroundService`** é o colete do vigia: um aviso fixo no Android, que a pessoa vê o tempo todo. É o que mantém o aplicativo vivo.
- **Guardar primeiro, enviar depois.** No túnel não há rede, e o ponto não pode se perder.
- **`distanceInterval`** e **`deferredUpdatesInterval`** entregam os pontos em grupos. É a diferença entre uma bateria que dura a tarde e uma que não.
- **`terminarEntrega`** é tão importante quanto começar. Rota esquecida ligada é queixa certa, e com razão.

Fechado à força pela pessoa, tudo para. Nenhum dos dois sistemas permite contornar isso. O iPhone reabre o aplicativo só para uma **cerca**.

> [!nao] Pedir “sempre” para mostrar as feiras do bairro
>
> “Durante o uso” basta. A Apple e o Google recusam, e o Google pede um **vídeo** mostrando o recurso que justifica.

> [!atencao] Pense em quem é seguido
>
> Um rastreador ligado sem a pessoa saber é uma arma nas mãos de um chefe abusivo ou de um ex. Mostre sempre que está ligado, deixe parar com um toque, ligue só durante a tarefa e **apague** os pontos depois da entrega. Pela LGPD, quem coleta responde por isso.
