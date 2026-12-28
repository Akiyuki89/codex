> [!definicao]
>
> **Notificação** é o aviso que aparece fora do aplicativo: no alto da tela, na tela de bloqueio, no relógio. A **local** é criada pelo próprio aparelho, e serve para lembretes. A [**push**](/conceitos/notificacoes-push-com-firebase-no-flutter) sai de um servidor, e serve para novidades que o celular não teria como adivinhar. Aqui tratamos da local.

> [!analogia] O despertador na cabeceira
>
> Antes de dormir, você marca seis e meia no despertador. Depois **dorme**. Não fica acordado contando os minutos: quem vigia a hora é o relógio. Se você trocar o relógio de lugar, ele continua valendo. Se o relógio nunca foi marcado, ou se alguém tirou a pilha, ele não toca, e gritar “acorda!” na véspera não ajuda. O aplicativo faz o mesmo: **marca** e pode ir dormir.

```animacao
despertador-de-cabeceira-fl
```

## Preparar

O pacote é o **`flutter_local_notifications`**. No Android, para avisos **agendados**, ele pede três ajustes no projeto:

```kotlin android/app/build.gradle.kts
android {
    // A versão 23 do pacote exige 37. O Flutter 3.50 usa 36 se você não disser nada.
    compileSdk = 37

    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4")
}
```

> **`compileSdk` não é `targetSdk`.** O primeiro diz com qual versão o projeto é **compilado**, e subir não muda o comportamento do aplicativo. O segundo diz para qual versão ele foi **preparado**, e esse, sim, liga regras novas.

```xml android/app/src/main/AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Para remarcar os avisos depois que o celular reinicia. -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <application>
        <receiver
            android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationReceiver"
            android:exported="false" />
        <receiver
            android:name="com.dexterous.flutterlocalnotifications.ScheduledNotificationBootReceiver"
            android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
    </application>
</manifest>
```

Sem os dois `receiver`, o agendamento **não dá erro**. O aviso só não aparece, e é a dúvida mais comum sobre o pacote.

## A hora certa

“Amanhã às 9 h” parece uma conta de somar 24 horas. Nem sempre é. Quem mora em um lugar com **horário de verão** tem dias de 23 e de 25 horas. Por isso o pacote pede um `TZDateTime`: uma data que conhece o fuso.

```dart hora_do_lembrete.dart
import 'package:timezone/timezone.dart' as tz;

/// Véspera da devolução, às 9 h do relógio da pessoa.
/// Devolve `null` se essa hora já passou.
tz.TZDateTime? horaDoLembrete(DateTime devolucao, {required tz.TZDateTime agora}) {
  final hora = tz.TZDateTime(
    agora.location,
    devolucao.year,
    devolucao.month,
    devolucao.day - 1,
    9,
  );
  return hora.isAfter(agora) ? hora : null;
}
```

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:timezone/data/latest.dart';
import 'package:timezone/timezone.dart' as tz;

import 'hora_do_lembrete.dart';

void main() {
  test('véspera às 9 h, com e sem horário de verão', () {
    initializeTimeZones();
    // Em Lisboa, o relógio adianta na madrugada de 28 de março de 2027.
    for (final lugar in ['America/Sao_Paulo', 'Europe/Lisbon']) {
      final agora = tz.TZDateTime(tz.getLocation(lugar), 2027, 3, 27, 9);
      final certo = horaDoLembrete(DateTime(2027, 3, 29), agora: agora)!;
      print('$lugar: lembrete às ${certo.hour} h; '
          'somando 24 h daria ${agora.add(const Duration(hours: 24)).hour} h');
    }
    final tarde = tz.TZDateTime(tz.getLocation('America/Sao_Paulo'), 2027, 3, 28, 15);
    print('já passou: ${horaDoLembrete(DateTime(2027, 3, 29), agora: tarde)}');
  });
}
```

```text
America/Sao_Paulo: lembrete às 9 h; somando 24 h daria 9 h
Europe/Lisbon: lembrete às 9 h; somando 24 h daria 10 h
já passou: null
```

## Ligar, pedir e agendar

```dart lembretes.dart
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_timezone/flutter_timezone.dart';
import 'package:timezone/data/latest.dart';
import 'package:timezone/timezone.dart' as tz;

import 'hora_do_lembrete.dart';

class Lembretes {
  Lembretes(this._avisos);

  final FlutterLocalNotificationsPlugin _avisos;

  static const _canal = NotificationDetails(
    android: AndroidNotificationDetails(
      'devolucoes',
      'Devoluções',
      channelDescription: 'Um lembrete na véspera de cada devolução.',
      category: AndroidNotificationCategory.reminder,
    ),
    iOS: DarwinNotificationDetails(threadIdentifier: 'devolucoes'),
  );

  /// Uma vez, antes do runApp. Não mostra pergunta nenhuma.
  Future<void> ligar({required ValueChanged<String> aoTocar}) async {
    initializeTimeZones();
    final fuso = await FlutterTimezone.getLocalTimezone();
    tz.setLocalLocation(tz.getLocation(fuso.identifier));

    await _avisos.initialize(
      settings: const InitializationSettings(
        android: AndroidInitializationSettings('ic_aviso'),
        iOS: DarwinInitializationSettings(
          requestAlertPermission: false,
          requestBadgePermission: false,
          requestSoundPermission: false,
        ),
      ),
      onDidReceiveNotificationResponse: (toque) {
        if (toque.payload case final caminho? when caminho.isNotEmpty) aoTocar(caminho);
      },
    );
  }

  /// No toque do botão “Me lembre”.
  Future<bool> pedirPermissao() async {
    final android = _avisos
        .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>();
    if (android != null) return await android.requestNotificationsPermission() ?? false;
    final iphone = _avisos
        .resolvePlatformSpecificImplementation<IOSFlutterLocalNotificationsPlugin>();
    return await iphone?.requestPermissions(alert: true, sound: true) ?? false;
  }

  Future<void> agendar({
    required int emprestimo,
    required String livro,
    required DateTime devolucao,
  }) async {
    final quando = horaDoLembrete(devolucao, agora: tz.TZDateTime.now(tz.local));
    if (quando == null) return;
    await _avisos.zonedSchedule(
      id: emprestimo,
      title: 'Amanhã é dia de devolver',
      body: livro,
      scheduledDate: quando,
      notificationDetails: _canal,
      androidScheduleMode: AndroidScheduleMode.inexactAllowWhileIdle,
      payload: '/emprestimos/$emprestimo',
    );
  }

  /// O livro voltou, ou o prazo mudou.
  Future<void> cancelar(int emprestimo) => _avisos.cancel(id: emprestimo);
}
```

- **O canal** (`devolucoes`, “Devoluções”) aparece nos Ajustes do Android. A pessoa pode calar só ele. Som e importância são definidos na **criação**: mudar no código depois não altera um canal que já existe no aparelho.
- **O `id`** é o número do empréstimo. Agendar de novo com o mesmo `id` **substitui** o aviso, em vez de somar outro.
- **`ic_aviso`** é um desenho em `res/drawable`, branco sobre transparente. Um ícone colorido vira um quadrado cinza.
- **O `payload`** é o caminho da tela. O toque chama `aoTocar`, e ali o [roteador](/conceitos/go-router-no-flutter) faz o resto.

### Se o aplicativo estava fechado

Quando o toque **abre** o aplicativo, o `aoTocar` não é chamado: ainda não havia ninguém ouvindo. Pergunte ao pacote antes de decidir a primeira tela:

```dart primeira_tela.dart
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

Future<String> primeiraTela(FlutterLocalNotificationsPlugin avisos) async {
  final abertura = await avisos.getNotificationAppLaunchDetails();
  if (abertura?.didNotificationLaunchApp ?? false) {
    return abertura?.notificationResponse?.payload ?? '/';
  }
  return '/';
}
```

## Hora exata ou aproximada

Para economizar bateria, o Android junta os avisos e os entrega em grupos. O modo de agendar diz o quanto você aceita esperar:

| Modo | Quando aparece | Precisa de autorização? |
| --- | --- | --- |
| `inexactAllowWhileIdle` | Perto da hora, com folga de minutos | Não |
| `exactAllowWhileIdle` | Na hora | Sim |
| `alarmClock` | Na hora, com o ícone de alarme no alto da tela | Sim |

A autorização é a `SCHEDULE_EXACT_ALARM`. Do **Android 14** em diante, ela vem **negada** em instalações novas, e a pessoa precisa ligá-la nos Ajustes. Há também a `USE_EXACT_ALARM`, concedida sem pergunta, mas a Google Play só a aceita em **despertadores e agendas**.

O lembrete do Sebinho pode chegar às 9h07. Fica com o aproximado, e não pede nada a mais.

## Os limites

- **iPhone: 64 avisos pendentes.** O sistema descarta o que passar disso. Agende só os próximos e complete a lista a cada abertura.
- **Alguns Android: 500 alarmes.** Aparelhos da Samsung lançam erro acima disso.
- **Fabricantes que matam o aplicativo.** Alguns celulares cortam agendamentos para poupar bateria. O problema aparece em um modelo e some em outro. Teste em [mais de um aparelho](/conceitos/testes-em-varios-aparelhos-no-flutter).
- **Força de parada.** Se a pessoa usar “Forçar parada” nos Ajustes do Android, os avisos agendados somem até a próxima abertura.

## Conferir

O que não exige celular é a conta da hora, e ela já está testada acima. O resto pede um aparelho: agende para dali a um minuto, feche o aplicativo e espere. Repita **depois de reiniciar o celular**, que é onde o `receiver` esquecido aparece. `pendingNotificationRequests()` lista o que está marcado, e é um bom item para um menu de desenvolvimento.

> [!sim] Um aviso útil, com destino
>
> “Amanhã é dia de devolver”, com o nome do livro, às 9 h. O toque abre o empréstimo, com o botão de renovar à vista.

> [!nao] Convocar a pessoa de volta
>
> “Sentimos sua falta!”, às 21 h. A pessoa desliga os avisos, e o lembrete que importava some junto.

> [!atencao] Cancelar também é tarefa sua
>
> O livro foi devolvido ontem, e hoje chega o lembrete. Toda ação que muda o prazo precisa mexer no aviso: renovar, devolver, cancelar e sair da conta.
