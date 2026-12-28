> [!definicao]
>
> O **widget da tela inicial** é aquele quadrinho entre os ícones do celular: o tempo, a agenda, a próxima música. Apesar do nome, ele **não é um widget do Flutter**. É um desenho feito com as ferramentas do próprio sistema: **Glance** no Android, **SwiftUI** no iPhone. O que o Flutter faz é **entregar os dados** e pedir que ele se redesenhe.

> [!analogia] A lousa na calçada
>
> O restaurante põe uma lousa na porta: “Hoje: feijoada, R$ 28”. Quem passa **lê sem entrar**. A lousa não tem cozinha, não faz conta, não sabe do estoque. Alguém lá dentro decide e, de vez em quando, **sai e escreve**. Não dá para sair a cada minuto. Se o prato acabou às duas, a lousa ainda mente por um tempo. Por isso o capricho está em escrever pouco, claro, e apagar quando muda.

```animacao
lousa-da-calcada-fl
```

## Como as peças conversam

**Do aplicativo à tela inicial**

```fluxo
O Dart decide o que mostrar e monta textos prontos
home_widget guarda os textos em uma área dividida
O Dart pede: redesenhe
O sistema acorda o código nativo do widget
O código nativo lê os textos e desenha
```

A **área dividida** é a preferência compartilhada no Android e um **App Group** no iPhone. O pacote **`home_widget`** cuida dela e do pedido. O desenho, você escreve duas vezes.

## Decidir no Dart

O widget do Sebinho mostra a **próxima devolução**. Cada conta feita no código nativo teria de ser escrita, e corrigida, em Kotlin **e** em Swift. Então ele recebe o texto pronto:

```dart lousa.dart
typedef Emprestimo = ({int id, String titulo, DateTime devolucao});
typedef Lousa = ({String titulo, String prazo, String abrir});

Lousa montarLousa(List<Emprestimo> emprestimos, {required DateTime hoje}) {
  if (emprestimos.isEmpty) {
    return (titulo: 'Nada para devolver', prazo: 'Que tal um livro novo?', abrir: '/busca');
  }
  final proximo = emprestimos.reduce((a, b) => a.devolucao.isBefore(b.devolucao) ? a : b);
  final dia = DateTime.utc(hoje.year, hoje.month, hoje.day);
  final ate = DateTime.utc(
    proximo.devolucao.year,
    proximo.devolucao.month,
    proximo.devolucao.day,
  ).difference(dia).inDays;
  final data = '${proximo.devolucao.day}/${proximo.devolucao.month}';
  return (
    titulo: proximo.titulo,
    prazo: ate < 0 ? 'Venceu em $data' : 'Devolver até $data',
    abrir: '/emprestimos/${proximo.id}',
  );
}
```

```dart
import 'package:flutter_test/flutter_test.dart';

import 'lousa.dart';

void main() {
  test('o que a lousa diz', () {
    final hoje = DateTime(2026, 12, 28, 23, 50);
    final livros = <Emprestimo>[
      (id: 31, titulo: 'Vidas Secas', devolucao: DateTime(2027, 1, 9)),
      (id: 17, titulo: 'Dom Casmurro', devolucao: DateTime(2026, 12, 30)),
    ];
    for (final (quando, lista) in [
      ('dois livros', livros),
      ('uma semana depois', livros),
      ('nenhum', <Emprestimo>[]),
    ]) {
      final dia = quando.startsWith('uma') ? hoje.add(const Duration(days: 7)) : hoje;
      final l = montarLousa(lista, hoje: dia);
      print('$quando: ${l.titulo} | ${l.prazo} | ${l.abrir}');
    }
  });
}
```

```text
dois livros: Dom Casmurro | Devolver até 30/12 | /emprestimos/17
uma semana depois: Dom Casmurro | Venceu em 30/12 | /emprestimos/17
nenhum: Nada para devolver | Que tal um livro novo? | /busca
```

Repare que ele diz “até 30/12”, e **não** “faltam 2 dias”. O widget pode ficar horas sem se redesenhar. A data continua certa, e a contagem ficaria velha à meia-noite.

## Entregar

```dart tela_inicial.dart
import 'package:home_widget/home_widget.dart';

import 'lousa.dart';

class TelaInicial {
  static const _grupo = 'group.br.com.exemplo.sebinho';

  /// Uma vez, na abertura. Só o iPhone usa.
  Future<void> ligar() => HomeWidget.setAppGroupId(_grupo);

  Future<void> escrever(Lousa lousa) async {
    await Future.wait([
      HomeWidget.saveWidgetData('titulo', lousa.titulo),
      HomeWidget.saveWidgetData('prazo', lousa.prazo),
      HomeWidget.saveWidgetData('abrir', lousa.abrir),
    ]);
    await HomeWidget.updateWidget(
      qualifiedAndroidName: 'br.com.exemplo.sebinho.DevolucaoReceiver',
      iOSName: 'Devolucao',
    );
  }

  /// O caminho a abrir, tanto no toque que inicia o aplicativo quanto nos seguintes.
  Stream<String> get toques => HomeWidget.launches(
    (uri) => uri.scheme == 'sebinho' ? uri.path : null,
  );
}
```

Chame `escrever` quando **os dados mudam**: ao pegar, renovar e devolver um livro, e ao sair da conta. Nesse último caso, com a lista vazia. O nome do livro de alguém não pode ficar na tela inicial depois que ela saiu.

## Desenhar no Android

Com o **Glance**, que se escreve quase como o [Compose](/conceitos/glance-e-widgets-em-kotlin):

```kotlin android/app/src/main/kotlin/DevolucaoWidget.kt
class DevolucaoWidget : GlanceAppWidget() {
    // É isto que faz o widget enxergar o que o Dart guardou.
    override val stateDefinition = HomeWidgetGlanceStateDefinition()

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent { Conteudo(context, currentState()) }
    }

    @Composable
    private fun Conteudo(context: Context, estado: HomeWidgetGlanceState) {
        val dados = estado.preferences
        val abrir = dados.getString("abrir", "/") ?: "/"
        Column(
            modifier = GlanceModifier
                .fillMaxSize()
                .background(Color.White)
                .padding(16.dp)
                .clickable(
                    actionStartActivity<MainActivity>(context, Uri.parse("sebinho://app$abrir")),
                ),
        ) {
            Text(
                dados.getString("titulo", "Abra o Sebinho") ?: "",
                style = TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Bold),
                maxLines = 2,
            )
            Text(dados.getString("prazo", "") ?: "")
        }
    }
}

class DevolucaoReceiver : HomeWidgetGlanceWidgetReceiver<DevolucaoWidget>() {
    override val glanceAppWidget = DevolucaoWidget()
}
```

Faltam a dependência `androidx.glance:glance-appwidget`, o `receiver` no manifesto e um pequeno XML com o tamanho. As [páginas do pacote](https://docs.page/abausg/home_widget/setup/android) trazem os três.

## Desenhar no iPhone

No Xcode, crie um alvo do tipo **Widget Extension** e ligue o mesmo App Group nos dois alvos. O desenho é [SwiftUI](/conceitos/widgets-e-live-activities-em-swift):

```swift ios/Devolucao/Devolucao.swift
struct Entrada: TimelineEntry {
    let date: Date
    let titulo: String
    let prazo: String
    let abrir: String
}

struct Provedor: TimelineProvider {
    private func ler() -> Entrada {
        let dados = UserDefaults(suiteName: "group.br.com.exemplo.sebinho")
        return Entrada(
            date: .now,
            titulo: dados?.string(forKey: "titulo") ?? "Abra o Sebinho",
            prazo: dados?.string(forKey: "prazo") ?? "",
            abrir: dados?.string(forKey: "abrir") ?? "/"
        )
    }

    func placeholder(in context: Context) -> Entrada {
        Entrada(date: .now, titulo: "Dom Casmurro", prazo: "Devolver até 30/12", abrir: "/")
    }

    func getSnapshot(in context: Context, completion: @escaping (Entrada) -> Void) {
        completion(ler())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entrada>) -> Void) {
        // Um quadro só: quem pede o próximo é o aplicativo.
        completion(Timeline(entries: [ler()], policy: .never))
    }
}

struct Devolucao: Widget {
    var body: some WidgetConfiguration {
        // O mesmo nome do iOSName, no Dart.
        StaticConfiguration(kind: "Devolucao", provider: Provedor()) { entrada in
            VStack(alignment: .leading) {
                Text(entrada.titulo).font(.headline).lineLimit(2)
                Text(entrada.prazo).font(.subheadline)
            }
            .containerBackground(.background, for: .widget)
            .widgetURL(URL(string: "sebinho://app\(entrada.abrir)?homeWidget"))
        }
        .supportedFamilies([.systemSmall])
    }
}
```

O `?homeWidget` no fim do endereço é como o pacote reconhece que o toque veio do widget.

## De quanto em quanto tempo

O sistema protege a bateria, e o widget não se redesenha quando quer:

- **iPhone**: há uma cota diária. Para um widget visto com frequência, a Apple fala em algo entre **40 e 70 atualizações por dia**. Pedidos feitos com o aplicativo aberto não entram na conta.
- **Android**: o próprio sistema redesenha, no máximo, a cada 30 minutos. O aplicativo pode pedir quando houver novidade.
- **Com o aplicativo fechado**, quem atualiza é uma [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-flutter), que chama o mesmo `escrever`.

Por isso há informação que não combina com widget: contagem de segundos, placar ao vivo. No iPhone, isso é papel das **Live Activities**, que aparecem na tela bloqueada enquanto algo está acontecendo. O pacote `live_activities` as inicia pelo Dart, e o desenho também é SwiftUI.

### E se o desenho for complicado

Um gráfico de leitura do ano seria penoso de refazer duas vezes. `HomeWidget.renderFlutterWidget` desenha um widget do Flutter em uma **imagem**, que os dois lados mostram. Perde-se o que vem de graça no nativo: fonte do sistema, tema escuro automático e leitura por voz. Use só para a parte que é figura.

## Cuidados

- **Primeira vez.** O widget pode ser posto na tela antes de alguém abrir o aplicativo. O texto padrão precisa fazer sentido: “Abra o Sebinho”.
- **Está à vista de todos.** Não mostre o que é particular, ou ofereça a opção de esconder.
- **Nomes iguais.** `DevolucaoReceiver`, `Devolucao` e o App Group aparecem em dois idiomas de código. Uma letra diferente, e nada acontece, sem erro nenhum.

> [!sim] Uma informação só
>
> O próximo livro e a data. Quem olha entende em um segundo, e o toque leva à tela daquele empréstimo.

> [!nao] O aplicativo em miniatura
>
> Lista, botões, gráfico e aviso no espaço de quatro ícones. Ninguém lê, a atualização pesa, e são dois códigos nativos para manter.

> [!atencao] Mostrar de quando é
>
> Se a informação pode envelhecer, escreva a hora em letra pequena: “às 14h32”. Uma lousa com data nunca mente.
