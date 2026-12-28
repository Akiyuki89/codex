> [!definicao]
>
> Um aplicativo Flutter é uma função **`main`** que chama **`runApp`** e entrega **uma peça**. Essa peça contém outras, que contêm outras, até chegar ao texto e ao botão. Cada peça se chama **widget**.

> [!analogia] O sanduíche em camadas
>
> Pão, queijo, alface, tomate, pão. Você monta **de fora para dentro**, e cada camada segura a próxima. Ninguém põe o tomate solto na mesa. No Flutter, o `MaterialApp` é o pão, o `Scaffold` é a base da tela, e lá no meio está o recheio: um `Text`. Para trocar o recheio, você não refaz o pão.

```animacao
sanduiche-em-camadas-fl
```

## Criar e rodar

```bash
flutter create sebinho
cd sebinho
flutter run -d chrome
```

O nome usa letras minúsculas e `_`, sem acento nem hífen. O `-d` escolhe o destino, e `flutter devices` lista os que existem no seu computador.

O projeto já nasce com um exemplo de contador. Apague o conteúdo de `lib/main.dart` e ponha o Sebinho:

```dart lib/main.dart
import 'package:material_ui/material_ui.dart';

void main() {
  runApp(const SebinhoApp());
}

class SebinhoApp extends StatelessWidget {
  const SebinhoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Sebinho',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.brown),
      ),
      home: const PaginaDoLivro(),
    );
  }
}

class PaginaDoLivro extends StatefulWidget {
  const PaginaDoLivro({super.key});

  @override
  State<PaginaDoLivro> createState() => _PaginaDoLivroState();
}

class _PaginaDoLivroState extends State<PaginaDoLivro> {
  int reservas = 0;

  void reservar() {
    setState(() => reservas++);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sebinho')),
      body: Center(child: Text('Dom Casmurro: $reservas na fila')),
      floatingActionButton: FloatingActionButton(
        onPressed: reservar,
        tooltip: 'Reservar',
        child: const Icon(Icons.bookmark_add),
      ),
    );
  }
}
```

## De fora para dentro

```ramos
SebinhoApp
MaterialApp: tema, título e navegação
Scaffold: o esqueleto da tela
AppBar: a barra de cima
Center e Text: o recheio
FloatingActionButton: o botão redondo
```

- **`runApp`** recebe a peça de fora e ocupa a tela inteira com ela.
- **`build`** responde a uma pergunta: “como você está agora?”. A resposta é outra peça.
- **`const`** marca o que nunca muda. O editor avisa quando dá para pôr.

## A peça que lembra

`SebinhoApp` é um **StatelessWidget**: não guarda nada. `PaginaDoLivro` é um **StatefulWidget**: ela tem ao lado um **State**, e é lá que mora o `reservas`.

O ponto central é este trecho:

```text
setState(() => reservas++);
```

Ele faz duas coisas: soma um **e avisa** o Flutter que a peça precisa ser desenhada de novo. Tiramos o `setState` e tocamos no botão, em um teste automático:

```text Um toque no botão
Com setState, a tela mostra:  "Dom Casmurro: 1 na fila"
Sem setState:
  a variável agora vale 1
  e a tela continua em "Dom Casmurro: 0 na fila"
```

A variável mudou. A tela, não, porque ninguém avisou. É o engano mais comum da primeira semana.

> [!sim] Mude uma coisa por vez
>
> Troque `Colors.brown` por `Colors.teal`, salve e olhe. Troque o ícone, salve e olhe. A tela muda em segundos com o [hot reload](/conceitos/hot-reload-e-hot-restart-no-flutter).

> [!nao] Pôr tudo em um arquivo para sempre
>
> Um arquivo serve para o primeiro dia. Assim que houver duas telas, dê um arquivo a cada uma.

> [!atencao] O teste que vem pronto vai quebrar
>
> `flutter create` traz um `test/widget_test.dart` que procura o contador original. Quando você troca o `main.dart`, ele falha. Não é defeito seu: apague esse arquivo por enquanto, ou reescreva quando chegar a [testes de widget](/conceitos/testes-de-unidade-e-de-widget-no-flutter).
