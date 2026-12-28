> [!definicao]
>
> **Atualizar o Flutter** é trocar a ferramenta com que tudo é feito: a linguagem, o motor de desenho, os componentes e a forma de compilar. O aplicativo já publicado não muda. O que muda é o **próximo** que você compilar.

> [!analogia] A revisão na quilometragem
>
> O manual do carro marca: a cada dez mil quilômetros, uma **revisão**. Troca-se o óleo e olha-se o freio, em uma manhã. Quem pula três revisões não economiza três manhãs. Ele descobre tudo de uma vez, na estrada, com uma peça que já não se fabrica. E ninguém troca o óleo no meio da viagem de férias.

```animacao
revisao-na-quilometragem-fl
```

## De quanto em quanto tempo

| Canal | Ritmo | Para quem |
| --- | --- | --- |
| **stable** | a cada três meses, mais consertos no meio | todo aplicativo publicado |
| **beta** | todo mês | conferir antes o que vem na próxima |
| **main** | o dia inteiro | quem trabalha no próprio Flutter |

Não precisa ser no dia em que sai. Espere uma ou duas semanas, até aparecerem os primeiros consertos. Mas não pule um ano: as lojas passam a exigir ferramentas novas, e o conserto de cada versão se soma ao da seguinte.

## Antes de mexer

**Preparar**

```fluxo
Termine e publique o que está no meio do caminho.
Confira que todos os testes passam na versão atual.
Anote a versão de hoje: flutter --version.
Leia o guia de mudanças de cada versão entre a sua e a nova.
Crie um ramo só para isto.
```

O guia fica no site oficial, na página *Breaking changes and migration guides*, separado por versão. São títulos curtos. Leia todos e marque só os que tocam o seu projeto.

## Trocar

```bash
flutter upgrade --verify-only   # só conta se há versão nova
flutter upgrade
flutter pub outdated            # quais pacotes ficaram para trás
flutter pub upgrade --major-versions
```

Faça em **dois passos**, com um *commit* em cada: primeiro o Flutter, depois os pacotes. Se algo quebrar, você sabe qual dos dois foi.

### Duas versões na mesma máquina

O **FVM** é uma ferramenta que guarda várias versões do Flutter e usa a certa em cada projeto. Dá para testar a nova sem abandonar a antiga:

```bash
fvm use 3.50.4        # grava a escolha no arquivo .fvmrc
fvm flutter test
```

O `.fvmrc` vai para o Git, e o time inteiro fica igual. Sem o FVM, dá para prender a versão no próprio `pubspec.yaml`:

```yaml pubspec.yaml
environment:
  sdk: ^3.14.0
  flutter: 3.50.4
```

Quem estiver em outra versão recebe um erro ao baixar os pacotes. É melhor do que um defeito estranho que "só acontece na máquina da Bia".

## Consertar o que ficou velho

Pegamos um arquivo escrito ao modo antigo, com quatro chamadas aposentadas e um import que saiu de moda:

```dart lib/etiqueta.dart
import 'package:flutter/material.dart';

class Etiqueta extends StatelessWidget {
  const Etiqueta(this.texto, {super.key});

  final String texto;

  @override
  Widget build(BuildContext context) {
    final cores = Theme.of(context).colorScheme;
    return Container(
      color: cores.primary.withOpacity(0.2),
      child: Text(
        texto,
        textScaleFactor: 1.2,
        style: TextStyle(color: cores.onBackground),
      ),
    );
  }
}

class Escolha extends StatelessWidget {
  const Escolha({super.key, required this.ligada, required this.aoMudar});

  final bool ligada;
  final ValueChanged<bool> aoMudar;

  @override
  Widget build(BuildContext context) =>
      Switch(value: ligada, activeColor: Colors.teal, onChanged: aoMudar);
}
```

No Flutter 3.50, o `flutter analyze` apontou **cinco** problemas. **Depreciado** quer dizer: ainda funciona, mas vai sumir, e já existe um substituto. Primeiro, um ensaio, que não grava nada:

```bash
dart fix --dry-run
```

```text
4 proposed fixes in 1 file.

lib/etiqueta.dart
  deprecated_member_use - 4 fixes
```

Depois, para valer:

```bash
dart fix --apply
flutter pub add material_ui
flutter analyze
```

A última linha contou o que sobrou: **um** aviso. O que a ferramenta fez:

| Antes | Depois | Quem fez |
| --- | --- | --- |
| `package:flutter/material.dart` | `package:material_ui/material_ui.dart` | `dart fix` |
| `withOpacity(0.2)` | `withValues(alpha: 0.2)` | `dart fix` |
| `onBackground` | `onSurface` | `dart fix` |
| `activeColor` | `activeThumbColor` | `dart fix` |
| `textScaleFactor: 1.2` | `textScaler: TextScaler.linear(1.2)` | nós, à mão |

Três coisas que vimos no caminho:

- Logo depois do `dart fix --apply`, o analisador mostrou **18 erros**. Não era estrago: o import novo aponta para um pacote que ainda não estava instalado. O `flutter pub add` resolveu todos.
- Quando a ferramenta acrescenta sozinha o pacote ao `pubspec.yaml`, ela escreve `material_ui: any`, que aceita qualquer versão. Troque por uma faixa. O `flutter pub add` já faz isso.
- Nem todo substituto é **idêntico**. No seu tema, `onSurface` pode ser outra cor. Olhe a tela.

### O Material mudou de casa

Até a versão 3.47, o Material e o Cupertino vinham **dentro** do Flutter. Agora são pacotes, `material_ui` e `cupertino_ui`, com versões próprias. O import antigo ainda funciona na 3.50, com aviso.

Se um pacote que você usa ainda não migrou, ele procura o tema no lugar antigo e não o acha. Para a transição, o `material_ui` traz uma ponte, `MaterialUiCompatibilityBridge`, que se põe no `builder` do `MaterialApp`. Tire-a quando os pacotes estiverem em dia.

## A linguagem também sobe

A linha `sdk` do `pubspec.yaml` não é enfeite: ela diz qual **versão da linguagem** o seu código usa. Com `^3.12.0`, as novidades da 3.14 ficam desligadas, mesmo com o Flutter novo. O comando `dart migrate`, que nasceu no Dart 3.14, sobe um degrau de cada vez:

```bash
dart migrate --dry-run --target-sdk=3.14.0
dart migrate --apply --target-sdk=3.14.0
```

```text
sebinho:
  3.12.0 -> 3.13.0:
    Preparatory changes:
      0 changes made in 0 files.

    SDK constraint:
      Bumped ^3.12.0 -> ^3.13.0

  3.13.0 -> 3.14.0:
    Preparatory changes:
      0 changes made in 0 files.

    SDK constraint:
      Bumped ^3.13.0 -> ^3.14.0
```

Sem `--target-sdk`, ele sobe um degrau só.

### O Dart 4 está no horizonte

A página oficial prevê o Dart 4 para o segundo trimestre de 2027, com data ainda sujeita a mudança. Ele deixa de aceitar pacotes escritos para versões **anteriores à 3.0**. Seu código recente está bem. O risco é um pacote esquecido. Veja isso hoje:

```bash
flutter pub deps --style=compact
```

Pacote sem versão nova há anos é candidato a ser trocado. E mantenha o teto em `<4.0.0`, que é o que o `^3.14.0` já faz.

## As pastas nativas envelhecem

O `flutter upgrade` **não mexe** nas pastas `android` e `ios`. Elas ficam como no dia em que o projeto nasceu. Os sinais:

- a compilação do Android avisa que o Gradle ou o plugin está abaixo do mínimo, e diz qual usar;
- o Xcode pede para subir a versão mínima do iOS;
- o guia de mudanças cita um arquivo que você tem diferente.

O caminho mais seguro é criar um projeto vazio na versão nova e **comparar** as pastas com as suas:

```bash
flutter create --org br.com.sebinho --project-name sebinho /tmp/modelo
diff -r /tmp/modelo/android android | less
```

Ao mirar uma API nova do Android, o **comportamento** muda, e não só o número. Ao mirar a 35, a tela passou a ocupar o espaço atrás das barras do sistema. Ao mirar a 36, telas grandes ignoram a orientação travada. São mudanças que nenhum teste de unidade pega.

## Conferir

**Depois de compilar**

```fluxo
Rode todos os testes.
Olhe cada golden que mudou: a letra e as sombras mudam um pouco entre versões.
Compare as contagens e o tamanho com o orçamento.
Abra o aplicativo no aparelho mais fraco e no mais novo.
Faça o fluxo principal à mão, com teclado, rotação e modo escuro.
```

Golden que mudou não é golden quebrado. Olhe a figura. Se a diferença é da ferramenta, atualize os arquivos em um *commit* só para isso.

Depois, saia pela porta de sempre: [teste interno](/conceitos/teste-interno-e-testflight-no-flutter) e [liberação gradual](/conceitos/liberacao-gradual-e-volta-atras-no-flutter). Uma troca de motor merece mais dias em 5%.

## Não deu certo

```bash
flutter downgrade     # volta para a última versão usada neste canal
git switch main       # e o código volta junto
```

É por isso que o ramo é separado. Se o que trava é **um** pacote, veja se há versão nova, se há um pedido aberto no repositório dele, e só então pense em trocá-lo.

- [ ] A mudança está em um ramo só dela
- [ ] O `flutter analyze` não mostra nada depreciado
- [ ] O CI e o time usam a versão nova
- [ ] Os goldens que mudaram foram olhados, um a um
- [ ] A próxima revisão está marcada na agenda

> [!sim] Quando usar
>
> A cada versão estável ou, no máximo, uma sim e outra não. Antes, se houver conserto de segurança.

> [!nao] Quando não usar
>
> Na semana do lançamento, ou junto com uma funcionalidade grande. Se quebrar, ninguém saberá qual das duas foi.

> [!atencao] Resumindo
>
> Marque a revisão, leia o manual e troque uma peça por vez. O carro que passa na oficina toda estação não para na estrada.
