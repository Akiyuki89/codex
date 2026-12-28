> [!definicao]
>
> **Biometria** é a conferência pelo corpo: a **digital** ou o **rosto**. Quem confere é o sistema do celular, com dados que ficam em uma área isolada dele. O aplicativo faz uma pergunta, “é a mesma pessoa que cadastrou este aparelho?”, e recebe **sim** ou **não**. Nunca a imagem, nunca quem é.

> [!analogia] O cachorro que reconhece o dono
>
> O cachorro da casa cheira quem chega. Se é o dono, abana o rabo. Se não é, late. Ele não sabe o nome, o CPF nem a idade de ninguém. Responde uma coisa só: **é da casa ou não é**. E às vezes erra: com o dono molhado de chuva, ele late. Por isso a porta também tem **chave**. E, claro, o cachorro não impede um ladrão que entre pela janela.

```animacao
cachorro-do-portao-fl
```

## Preparar

No Android, a tela principal precisa ser uma `FlutterFragmentActivity`, porque a janela da biometria é um fragmento:

```kotlin android/app/src/main/kotlin/MainActivity.kt
import io.flutter.embedding.android.FlutterFragmentActivity

class MainActivity : FlutterFragmentActivity()
```

E a permissão, que não abre pergunta nenhuma:

```xml android/app/src/main/AndroidManifest.xml
<uses-permission android:name="android.permission.USE_BIOMETRIC" />
```

Falta um ajuste no tema. No Android 8 e nos anteriores, a janela fecha o aplicativo se o tema de abertura não vier da família `AppCompat`. O projeto novo do Flutter não vem assim:

```xml android/app/src/main/res/values/styles.xml
<style name="LaunchTheme" parent="Theme.AppCompat.DayNight">
    <!-- o resto do estilo não muda -->
</style>
```

Se houver uma pasta `values-night`, mude lá também.

No iPhone, a frase do Face ID. Sem ela, aparelhos com Face ID recusam:

```xml ios/Runner/Info.plist
<key>NSFaceIDUsageDescription</key>
<string>Para abrir o seu histórico de leitura sem digitar a senha.</string>
```

## Pedir

No Sebinho, o histórico de leitura é particular: ele diz muito sobre a pessoa. Quem quiser o protege. O pacote é o **`local_auth`**:

```dart cadeado.dart
import 'package:local_auth/local_auth.dart';
import 'package:local_auth_android/local_auth_android.dart';

enum Resultado { abriu, desistiu, bloqueado, semProtecao, falhou }

class Cadeado {
  Cadeado([LocalAuthentication? sistema]) : _sistema = sistema ?? LocalAuthentication();

  final LocalAuthentication _sistema;

  /// O aparelho tem senha, digital ou rosto? Decide se a opção aparece.
  Future<bool> podeUsar() => _sistema.isDeviceSupported();

  Future<Resultado> pedir(String motivo) async {
    try {
      final ok = await _sistema.authenticate(
        localizedReason: motivo,
        persistAcrossBackgrounding: true,
        authMessages: const [
          AndroidAuthMessages(signInTitle: 'Confirme que é você', cancelButton: 'Agora não'),
        ],
      );
      return ok ? Resultado.abriu : Resultado.falhou;
    } on LocalAuthException catch (e) {
      return switch (e.code) {
        LocalAuthExceptionCode.userCanceled ||
        LocalAuthExceptionCode.systemCanceled ||
        LocalAuthExceptionCode.timeout => Resultado.desistiu,
        LocalAuthExceptionCode.temporaryLockout ||
        LocalAuthExceptionCode.biometricLockout => Resultado.bloqueado,
        LocalAuthExceptionCode.noCredentialsSet => Resultado.semProtecao,
        _ => Resultado.falhou,
      };
    }
  }
}
```

- **A senha do aparelho entra sozinha.** Por padrão, quem não consegue pela digital usa o PIN ou o desenho. Mude isso com `biometricOnly: true` só quando houver motivo forte: mãos molhadas, máscara e dedo machucado existem.
- **`localizedReason`** aparece na janela. Escreva **o que será aberto**, e não “Autentique-se”.
- **`AndroidAuthMessages`**: no Android, os textos padrão estão **em inglês**. No iPhone, o sistema traduz.
- **`persistAcrossBackgrounding`**: se entrar uma ligação no meio, o pacote tenta de novo quando a pessoa volta.

As três primeiras exceções viram `desistiu`, e a tela **não mostra nada** nesse caso. Quem tocou em “Agora não” já sabe o que fez.

O pacote tem uma peça trocável, a plataforma. No teste, ela vira um dublê que responde o que quisermos:

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:local_auth/local_auth.dart';
import 'package:local_auth_platform_interface/local_auth_platform_interface.dart';

import 'cadeado.dart';

class AparelhoDeMentira extends LocalAuthPlatform {
  LocalAuthExceptionCode? recusa;

  @override
  Future<bool> authenticate({
    required String localizedReason,
    required Iterable<AuthMessages> authMessages,
    AuthenticationOptions options = const AuthenticationOptions(),
  }) async => switch (recusa) {
    null => true,
    final codigo => throw LocalAuthException(code: codigo),
  };
}

void main() {
  test('cada resposta tem o seu destino', () async {
    final aparelho = LocalAuthPlatform.instance = AparelhoDeMentira();
    for (final codigo in [
      null,
      LocalAuthExceptionCode.userCanceled,
      LocalAuthExceptionCode.temporaryLockout,
      LocalAuthExceptionCode.noCredentialsSet,
    ]) {
      aparelho.recusa = codigo;
      final r = await Cadeado().pedir('Abrir o seu histórico de leitura');
      print('${codigo?.name ?? 'reconheceu'}: ${r.name}');
    }
  });
}
```

```text
reconheceu: abriu
userCanceled: desistiu
temporaryLockout: bloqueado
noCredentialsSet: semProtecao
```

## Quando pedir de novo

Pedir a cada toque irrita. Nunca mais pedir não protege. O costume é uma **folga**: vale por alguns minutos fora do aplicativo.

```dart folga.dart
import 'package:flutter_test/flutter_test.dart';

/// Decide se é preciso conferir de novo. O relógio vem de fora, para o teste.
class Folga {
  Folga(this._agora, {this.duracao = const Duration(minutes: 2)});

  final DateTime Function() _agora;
  final Duration duracao;
  DateTime? _saiu;
  var _aberta = false;

  bool get precisaPedir {
    if (!_aberta) return true;
    final saiu = _saiu;
    return saiu != null && _agora().difference(saiu) > duracao;
  }

  void abriu() {
    _aberta = true;
    _saiu = null;
  }

  void foiParaTras() => _saiu ??= _agora();
}

void main() {
  test('dois minutos de folga', () {
    var hora = DateTime(2026, 12, 28, 10);
    final folga = Folga(() => hora);
    print('na abertura: ${folga.precisaPedir}');

    folga
      ..abriu()
      ..foiParaTras();
    hora = hora.add(const Duration(seconds: 40));
    print('voltou em 40 s: ${folga.precisaPedir}');

    hora = hora.add(const Duration(minutes: 5));
    print('voltou em mais 5 min: ${folga.precisaPedir}');
  });
}
```

```text
na abertura: true
voltou em 40 s: false
voltou em mais 5 min: true
```

Chame `foiParaTras` no `onPause` de um [`AppLifecycleListener`](/conceitos/ciclo-de-vida-do-state-no-flutter). E cubra a tela sensível nesse instante: o sistema fotografa o aplicativo para a lista dos abertos recentemente.

## O que isso protege, e o que não

O retorno do `local_auth` é um **`bool` dentro do seu aplicativo**. Em um aparelho adulterado, alguém pode trocar esse valor. Pense nele como uma cortina: protege do curioso que pegou o celular desbloqueado, e não de quem domina o aparelho.

| Você precisa… | O bastante é… |
| --- | --- |
| Esconder uma tela de quem está perto | `local_auth`, como acima |
| Proteger o token de login | Guardá-lo no [cofre do sistema](/conceitos/dados-sensiveis-no-flutter), com a leitura **presa à biometria** |
| Confirmar um pagamento | O servidor conferir uma assinatura feita com chave do aparelho |

Na segunda linha está a diferença. O cofre **não entrega a chave** sem a conferência, e não há `bool` para trocar. O `flutter_secure_storage` tem opções para isso nos dois sistemas.

E biometria **não é login**. O servidor não sabe de dedos. A pessoa entra uma vez com a [conta dela](/conceitos/login-e-renovacao-de-token-no-flutter), e a biometria só destranca o que já está no aparelho.

## Cuidados

- **É opção de quem usa.** Ofereça em Ajustes, desligada, e peça a conferência **para ligar e para desligar**.
- **Mais de um dedo cadastrado.** O sistema aceita qualquer digital do aparelho. Se um filho cadastrou a dele, ela abre. Não prometa “só você”.
- **Aparelho sem proteção.** `podeUsar` responde `false`: esconda a opção, em vez de mostrar uma que não funciona.
- **Cadastro novo.** O cofre pode ser configurado para esquecer a chave quando uma digital é acrescentada. Nesse caso, prepare o caminho de volta ao login.

> [!sim] Dizer o que será aberto
>
> “Abrir o seu histórico de leitura”, com a senha do aparelho como saída e silêncio quando a pessoa desiste.

> [!nao] Trocar a senha por um bool
>
> Guardar a senha da conta em texto comum e soltá-la quando a biometria responde sim. Quem copiar o arquivo não precisa de dedo nenhum.

> [!atencao] No emulador dá para ensaiar
>
> O emulador do Android simula uma digital pelo painel de controles, e o simulador do iPhone tem Face ID no menu Features. Serve para o caminho da tela, não para a segurança.
