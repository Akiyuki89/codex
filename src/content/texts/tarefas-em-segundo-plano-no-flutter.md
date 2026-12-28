> [!definicao]
>
> **Tarefa em segundo plano** é um trabalho que acontece **sem o aplicativo na tela**, e até com ele fechado: mandar o que ficou pendente, baixar as novidades, limpar arquivos velhos. O aplicativo **não fica ligado** esperando. Ele deixa um pedido com o sistema, com as condições, e o sistema o acorda por pouco tempo quando achar bom.

> [!analogia] O padeiro da madrugada
>
> Você deixa um bilhete na padaria: “dez pães para amanhã cedo”. O padeiro trabalha **de madrugada**, quando você dorme. Ele não promete a hora do forno: junta o seu pedido com os outros, porque acender o forno para dez pães seria desperdício. Se faltar farinha, tenta na fornada seguinte. E você não pode mandar no meio: tudo o que ele precisa saber tem que **estar no bilhete**.

```animacao
padeiro-da-madrugada-fl
```

## Qual das ferramentas

| O que você quer | O caminho |
| --- | --- |
| Terminar um cálculo pesado com a tela aberta | Um [isolate](/conceitos/trabalho-pesado-em-isolates-no-flutter) |
| Avisar em uma hora marcada | Uma [notificação agendada](/conceitos/notificacoes-no-flutter) |
| Acordar quando algo muda no servidor | Uma [push](/conceitos/notificacoes-push-com-firebase-no-flutter) |
| Mandar e buscar dados sem pressa, com o aplicativo fechado | **`workmanager`**, este artigo |
| Tocar música, navegar, gravar um percurso | Um serviço em primeiro plano, com aviso fixo na tela |

O `workmanager` usa o WorkManager no Android e as Background Tasks no iPhone.

## O trabalho, sem o pacote

Comece pela função que faz o serviço. Ela recebe o que precisa e devolve se deu certo. Assim dá para [testá-la](/conceitos/testes-de-unidade-e-de-widget-no-flutter) sem celular:

```dart sincronizar.dart
/// Uma ação feita sem internet, esperando para subir.
typedef Pendente = ({String id, String acao});

abstract interface class Fila {
  Future<List<Pendente>> pendentes();
  Future<void> concluir(String id);
}

abstract interface class Servidor {
  /// O [id] identifica a ação: repetir com o mesmo não faz de novo.
  Future<void> enviar(String id, String acao);
}

/// `true`: terminou. `false`: tente de novo mais tarde.
Future<bool> sincronizar(Fila fila, Servidor servidor, {required DateTime prazo}) async {
  for (final p in await fila.pendentes()) {
    // Para antes de o sistema cortar no meio.
    if (DateTime.now().isAfter(prazo)) return false;
    try {
      await servidor.enviar(p.id, p.acao);
    } on Exception {
      return false;
    }
    await fila.concluir(p.id);
  }
  return true;
}
```

Três cuidados moram aqui:

1. **Pode ser cortada.** O sistema interrompe quando quer. Por isso cada ação é concluída **uma a uma**, e não todas no fim.
2. **Pode rodar duas vezes.** Se a queda vier entre `enviar` e `concluir`, a ação será enviada de novo. O `id` permite ao servidor [reconhecer a repetida](/conceitos/fila-de-acoes-pendentes-no-flutter).
3. **Tem prazo.** Ela para sozinha antes do limite.

Veja a queda no pior ponto, com a rede caindo na segunda ação:

```dart
import 'package:flutter_test/flutter_test.dart';

import 'sincronizar.dart';

class FilaDeTeste implements Fila {
  final itens = <Pendente>[
    (id: 'a1', acao: 'renovar 17'),
    (id: 'a2', acao: 'devolver 31'),
    (id: 'a3', acao: 'reservar 8'),
  ];
  @override
  Future<List<Pendente>> pendentes() async => [...itens];
  @override
  Future<void> concluir(String id) async => itens.removeWhere((p) => p.id == id);
}

class ServidorDeTeste implements Servidor {
  final feitas = <String, String>{};
  var chamadas = 0;
  @override
  Future<void> enviar(String id, String acao) async {
    chamadas++;
    final repetida = feitas.containsKey(id);
    feitas[id] = acao;
    print('  $acao${repetida ? ' (repetida, ignorada)' : ''}');
    // A ação chegou, mas a resposta se perdeu.
    if (chamadas == 2) throw Exception('sem rede');
  }
}

void main() {
  test('duas rodadas', () async {
    final fila = FilaDeTeste();
    final servidor = ServidorDeTeste();
    for (final rodada in [1, 2]) {
      print('rodada $rodada');
      final ok = await sincronizar(
        fila,
        servidor,
        prazo: DateTime.now().add(const Duration(seconds: 20)),
      );
      print('  terminou: $ok, restam ${fila.itens.length}');
    }
    print('ações no servidor: ${servidor.feitas.length}');
  });
}
```

```text
rodada 1
  renovar 17
  devolver 31
  terminou: false, restam 2
rodada 2
  devolver 31 (repetida, ignorada)
  reservar 8
  terminou: true, restam 0
ações no servidor: 3
```

Quatro envios, três ações. Nada se perdeu e nada foi feito em dobro.

## Entregar o pedido ao sistema

A função que o sistema chama precisa estar **fora de qualquer classe**, e com a anotação `vm:entry-point`. Sem ela, o compilador acha que ninguém a usa e a [remove da versão final](/conceitos/ofuscacao-do-codigo-no-flutter).

```dart tarefas.dart
import 'package:workmanager/workmanager.dart';

import 'sincronizar.dart';

const tarefaDeSincronizar = 'br.com.exemplo.sebinho.sincronizar';

@pragma('vm:entry-point')
void aoAcordar() {
  Workmanager().executeTask((tarefa, dados) async {
    // Outro isolate: nada do que o main criou existe aqui.
    final (fila, servidor) = await montarDoZero();
    return sincronizar(
      fila,
      servidor,
      prazo: DateTime.now().add(const Duration(seconds: 20)),
    );
  });
}

/// Chamado no main, antes do runApp.
Future<void> agendarTarefas() async {
  await Workmanager().initialize(aoAcordar);
  await Workmanager().registerPeriodicTask(
    tarefaDeSincronizar,
    tarefaDeSincronizar,
    frequency: const Duration(hours: 6),
    existingWorkPolicy: ExistingPeriodicWorkPolicy.update,
    constraints: Constraints(
      networkType: NetworkType.unmetered,
      requiresBatteryNotLow: true,
    ),
    backoffPolicy: BackoffPolicy.exponential,
    backoffPolicyDelay: const Duration(minutes: 1),
  );
}

Future<(Fila, Servidor)> montarDoZero() async => throw UnimplementedError('banco e rede');
```

- **`montarDoZero`**: a tarefa roda em um [isolate](/conceitos/isolates-em-dart) próprio. Abra o banco e o cliente de rede de novo. Uma variável global preenchida no `main` está vazia aqui.
- **`constraints`** são as condições. Com elas, a tarefa espera o Wi-Fi e uma bateria decente.
- **`ExistingPeriodicWorkPolicy.update`**: `agendarTarefas` roda a cada abertura, e não queremos dez tarefas iguais.
- **O retorno**: `false` pede nova tentativa, com espera crescente. Um erro lançado também conta como falha, mas sem repetição.

Para uma ação avulsa, como mandar uma foto assim que houver rede, use `registerOneOffTask`.

## O que cada sistema promete

| | Android | iPhone |
| --- | --- | --- |
| Intervalo mínimo | 15 minutos | Você sugere; o sistema decide |
| Na prática | Com atraso, mas roda | Costuma ser uma vez ao dia, conforme o uso |
| Tempo por vez | Poucos minutos | Cerca de 30 segundos |
| Aplicativo encerrado pela pessoa | Segue rodando na maioria dos aparelhos | Para, até ela abrir de novo |

No **iPhone**, a tarefa precisa estar listada no `Info.plist`, com **o mesmo nome** usado no Dart:

```xml ios/Runner/Info.plist
<key>UIBackgroundModes</key>
<array>
  <string>fetch</string>
</array>
<key>BGTaskSchedulerPermittedIdentifiers</key>
<array>
  <string>br.com.exemplo.sebinho.sincronizar</string>
</array>
```

O `AppDelegate.swift` também muda, por dois motivos: chamar `WorkmanagerPlugin.registerLaunchHandlers()` na abertura, e registrar os outros pacotes nativos, como o banco, para o segundo motor que roda a tarefa. A [página de instalação](https://docs.page/fluttercommunity/flutter_workmanager/quickstart) traz o trecho atual.

> **Não prometa o que o sistema não garante.** “Sincroniza a cada 15 minutos” será mentira em muitos celulares. Trate a tarefa como um **bônus**: o aplicativo também sincroniza ao abrir, e a tela mostra de quando são os dados.

### Trabalho longo

Enviar cem fotos não cabe em poucos minutos. No Android, passe um `foregroundServiceConfig`: a tarefa vira um **serviço em primeiro plano**, com um aviso fixo que diz o que está em andamento. Do Android 14 em diante, esse serviço precisa ter um **tipo** declarado, e o pacote já traz `dataSync` e `shortService`. Do Android 15 em diante, `dataSync` tem teto de 6 horas por dia.

## Ver funcionando

Tarefa em segundo plano não aparece no `flutter run`. Para não esperar horas:

- **Android**: instale em modo de depuração, feche e force pelo `adb`, com `adb shell cmd jobscheduler run -f <pacote> <número>`. Os números saem de `adb shell dumpsys jobscheduler`.
- **iPhone**: só em aparelho de verdade, pelo depurador do Xcode.
- **Nos dois**: grave no banco a hora e o resultado de cada rodada. Uma tela escondida com essa lista responde a maior parte das dúvidas.

> [!sim] Deixar a tarefa pequena e repetível
>
> Uma ação por vez, com identificador, parando sozinha antes do prazo. Se o sistema cortar, a próxima rodada continua de onde parou.

> [!nao] Um laço eterno
>
> Um `Timer.periodic` para “manter o aplicativo vivo”. Ele para assim que a tela apaga, e as tentativas de contornar isso são motivo de recusa nas lojas.

> [!atencao] O usuário manda mais
>
> Economia de bateria, “Restringir uso em segundo plano” e a atualização em segundo plano desligada no iPhone cancelam tudo. Nenhuma função essencial pode depender só da tarefa.
