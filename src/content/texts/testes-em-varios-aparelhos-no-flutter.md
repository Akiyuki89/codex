> [!definicao]
>
> Testar em **vários aparelhos** é procurar o que funciona no seu celular e quebra no dos outros. Mudam a largura, a altura, o tamanho da letra, a versão do sistema, o fabricante e a força do processador.

> [!analogia] A calça em corpos diferentes
>
> A costureira fez a calça sob medida para o manequim, e ficou linda. Aí ela pede que três pessoas **bem diferentes** provem: a mais alta, a mais baixa e uma que senta o dia inteiro. Em dez minutos aparece o que o manequim escondia. Chamar vinte pessoas de corpo **parecido** daria muito mais trabalho e mostraria quase nada.

```animacao
calca-em-tres-corpos-fl
```

## Primeiro, na memória

Um [teste de widget](/conceitos/testes-de-unidade-e-de-widget-no-flutter) aceita qualquer tamanho de tela. Dá para passar por dezenas de combinações em poucos segundos, antes de tocar em um aparelho.

Eis uma linha da lista de empréstimos. No celular de quem a escreveu, está perfeita:

```dart linha.dart
import 'package:material_ui/material_ui.dart';

class LinhaDoEmprestimo extends StatelessWidget {
  const LinhaDoEmprestimo({super.key, required this.titulo, required this.prazo});

  final String titulo;
  final String prazo;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      const Icon(Icons.menu_book, size: 40),
      Text(titulo),
      const Spacer(),
      Text(prazo),
      TextButton(onPressed: () {}, child: const Text('Renovar')),
    ],
  );
}
```

O **provador** monta a peça em cada combinação e guarda o que estourou:

```dart provador.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

typedef Corpo = ({String nome, double largura, double letra});

const corpos = <Corpo>[
  (nome: 'celular estreito', largura: 320, letra: 1),
  (nome: 'celular comum', largura: 411, letra: 1),
  (nome: 'celular comum, letra grande', largura: 411, letra: 2),
  (nome: 'tablet', largura: 800, letra: 1),
];

/// O que aconteceu em cada corpo. Nulo quer dizer que serviu.
Future<Map<String, String?>> provar(WidgetTester tester, Widget peca) async {
  final resultado = <String, String?>{};
  for (final c in corpos) {
    String? defeito;
    final antes = FlutterError.onError;
    FlutterError.onError = (d) => defeito ??= d.exceptionAsString().split('\n').first;
    tester.view
      ..devicePixelRatio = 1
      ..physicalSize = Size(c.largura, 800);
    await tester.pumpWidget(
      MaterialApp(
        key: UniqueKey(), // começa do zero a cada corpo
        home: Scaffold(
          body: MediaQuery.withClampedTextScaling(
            minScaleFactor: c.letra,
            maxScaleFactor: c.letra,
            child: peca,
          ),
        ),
      ),
    );
    FlutterError.onError = antes;
    resultado[c.nome] = defeito;
  }
  tester.view.reset();
  return resultado;
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'linha.dart';
import 'provador.dart';

void main() {
  testWidgets('a linha em quatro corpos', (tester) async {
    final r = await provar(
      tester,
      const LinhaDoEmprestimo(titulo: 'Vidas Secas', prazo: '10/05'),
    );
    r.forEach((nome, defeito) => print('${nome.padRight(28)} ${defeito ?? 'serviu'}'));
  });
}
```

```text
celular estreito             A RenderFlex overflowed by 71 pixels on the right.
celular comum                serviu
celular comum, letra grande  A RenderFlex overflowed by 294 pixels on the right.
tablet                       serviu
```

O conserto é dar ao título o espaço que **sobra**, com `Expanded`, e deixar os botões descerem quando não couberem:

```dart linha_nova.dart
import 'package:material_ui/material_ui.dart';

class LinhaDoEmprestimo extends StatelessWidget {
  const LinhaDoEmprestimo({super.key, required this.titulo, required this.prazo});

  final String titulo;
  final String prazo;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      const Icon(Icons.menu_book, size: 40),
      const SizedBox(width: 12),
      Expanded(
        child: Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Text(titulo),
            Text(prazo),
            TextButton(onPressed: () {}, child: const Text('Renovar')),
          ],
        ),
      ),
    ],
  );
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'linha_nova.dart';
import 'provador.dart';

void main() {
  testWidgets('a linha nova em quatro corpos', (tester) async {
    final r = await provar(
      tester,
      const LinhaDoEmprestimo(titulo: 'Memórias Póstumas de Brás Cubas', prazo: '10/05'),
    );
    r.forEach((nome, defeito) => print('${nome.padRight(28)} ${defeito ?? 'serviu'}'));
    expect(r.values.nonNulls, isEmpty);
  });
}
```

```text
celular estreito             serviu
celular comum                serviu
celular comum, letra grande  serviu
tablet                       serviu
```

Agora com um título bem mais comprido, e serviu em todos. Acrescente ao provador o que o seu público usa: alemão e árabe, tema escuro, celular deitado.

A letra do teste é um quadrado, mais larga que a de verdade. Ele é mais **rigoroso** que o aparelho. Se um caso falhar só nele, carregue a [fonte do aplicativo](/conceitos/golden-tests-no-flutter).

## Depois, os aparelhos

Há coisas que a memória não mostra: teclado, câmera, permissão, bateria, travadas. Para elas, monte um conjunto **pequeno e variado**:

| O aparelho | O que ele revela |
| --- | --- |
| Android barato, com pouca memória | lentidão, aplicativo encerrado pelo sistema |
| Android de um fabricante que mexe muito no sistema | notificação e tarefa em segundo plano que não chegam |
| Android na versão mais antiga que você aceita | função que não existe ali |
| iPhone pequeno, no iOS mais antigo aceito | largura, permissão, gesto de voltar |
| O mais novo de cada sistema | comportamento que acabou de mudar |

O Flutter 3.50 aceita Android a partir da API 24 e iOS a partir do 15. O **seu** mínimo pode ser maior. Olhe no painel da loja quais aparelhos os seus usuários têm, e comece pelos mais comuns.

Testar na versão mais nova **antes** de ela chegar ao público é o que evita susto. O Google e a Apple liberam versões de teste meses antes.

### Emulador ou aparelho?

| Pergunta | Emulador ou simulador | Aparelho |
| --- | --- | --- |
| O fluxo funciona? | sim | sim |
| Funciona naquela versão do sistema? | sim | sim |
| Está rápido? | **não serve** | sim, em [profile](/conceitos/modo-profile-e-aparelho-fraco-no-flutter) |
| Câmera, Bluetooth, biometria | parte, de mentira | sim |
| O fabricante mudou algo? | não | sim |

## Alugar aparelhos

Uma **fazenda de aparelhos** é um serviço com centenas de celulares ligados a um computador. Você envia o aplicativo com os [testes de integração](/conceitos/testes-de-integracao-no-flutter), escolhe os modelos e recebe o resultado, com vídeo.

O mais citado em tutoriais de Flutter é o **Firebase Test Lab**. Atenção: em dezembro de 2026, a página dele traz um aviso de **encerramento em 30 de setembro de 2027**. O caminho indicado pelo Google é a **Developer Device Platform**, no Google Cloud, que está em fase de prévia.

| | Firebase Test Lab | Developer Device Platform |
| --- | --- | --- |
| Situação | sai do ar em 30/09/2027 | prévia, pode mudar |
| Comando | `gcloud firebase test` | `gcloud beta device-run` |
| Android | os seus testes, ou o Robo, que toca em tudo sozinho | os seus testes |
| iOS | os seus testes, pelo XCTest do Xcode | idem |
| Conta | cota diária sem custo | exige conta paga no Google Cloud |

Quem começa hoje não deveria montar um processo novo sobre o que vai fechar. Há também serviços de outras empresas, como AWS Device Farm, BrowserStack e Codemagic. O que comparar: modelos que o seu público usa, preço por minuto, e se aceita testes do Flutter ou do [Patrol](/conceitos/testes-de-integracao-no-flutter).

Para o Android, o envio leva **dois** arquivos: o aplicativo e o teste. No `integration_test`, eles saem do Gradle:

```bash
flutter build apk --debug
cd android
./gradlew app:assembleAndroidTest
./gradlew app:assembleDebug -Ptarget=integration_test/reservar_test.dart
```

Antes disso, é preciso criar um arquivo `MainActivityTest.kt` na pasta `androidTest`. Ele é a tomada em que o serviço se liga, e o modelo está na página do pacote `integration_test`.

## Gente de verdade

Nenhum robô nota que um botão é feio, que um texto confunde ou que o polegar não alcança. Uma sessão de meia hora com três pessoas, cada uma com o próprio celular, revela o que a matriz não vê. O [teste interno](/conceitos/teste-interno-e-testflight-no-flutter) das lojas serve para isso.

**A ordem que gasta menos**

```fluxo
A cada mudança: dezenas de tamanhos, na memória.
A cada mudança: o caminho principal, em um emulador.
Uma vez por noite: três ou quatro aparelhos.
Antes de publicar: à mão, no mais fraco de todos.
Depois de publicar: olhe as falhas por modelo.
```

- [ ] O provador roda em toda tela nova
- [ ] Letra em 200% não esconde nenhum botão
- [ ] O aparelho mais fraco do time está na lista
- [ ] Sei quais são os cinco modelos mais usados pelo meu público
- [ ] Meu processo não depende de um serviço com data para acabar

> [!sim] Quando usar
>
> O provador na memória, sempre. A fazenda de aparelhos quando o público é grande e variado, ou quando aparecem falhas só em certos modelos.

> [!nao] Quando não usar
>
> Alugar vinte aparelhos para um aplicativo interno em que todos usam o mesmo celular. Teste nesse celular.

> [!atencao] Resumindo
>
> O manequim não senta nem dobra o joelho. Prove em corpos bem diferentes: muitos na memória, que é de graça, e poucos de verdade, escolhidos pela diferença.
