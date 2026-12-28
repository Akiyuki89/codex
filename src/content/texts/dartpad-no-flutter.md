> [!definicao]
>
> O **DartPad** (`dartpad.dev`) é uma página com um **editor** de um lado e o **resultado** do outro. Você escreve Dart ou Flutter, aperta **Run** e vê acontecer. Não há conta, instalação nem projeto.

> [!analogia] O piano da loja de instrumentos
>
> Na loja há um piano aberto. Você senta, toca três notas e descobre se gosta. Ninguém pede que você compre, afine ou carregue nada. Também não dá para levar aquele piano para o seu show. O DartPad é o piano da loja: ótimo para **experimentar**, e o concerto acontece em outro lugar.

```animacao
piano-da-loja-fl
```

## O primeiro teste

Abra a página, apague o que houver e escreva:

```dart main.dart
void main() {
  final estante = ['Dom Casmurro', 'Capitães da Areia', 'Vidas Secas'];

  for (final livro in estante) {
    print('Na estante: $livro');
  }
}
```

```text
Na estante: Dom Casmurro
Na estante: Capitães da Areia
Na estante: Vidas Secas
```

Aperte **Run**. As três linhas aparecem no painel ao lado. Agora erre de propósito: troque `print` por `prinr`. O DartPad sublinha a palavra e explica o problema antes mesmo de rodar. É o melhor treino para [ler mensagens de erro](/conceitos/ler-as-mensagens-de-erro-no-flutter).

## Com tela

O mesmo lugar roda Flutter. O resultado vira uma telinha que você pode tocar:

```dart main.dart
import 'package:material_ui/material_ui.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('Sebinho')),
        body: const Center(child: Text('Três livros na estante')),
      ),
    ),
  );
}
```

Se a versão que você abriu não conhecer o `material_ui`, use a linha antiga, `import 'package:flutter/material.dart';`. O resto do código não muda. A versão do Dart em uso aparece no canto de baixo da página.

## O que mudou em 2026

O DartPad foi refeito, e a versão nova está em **beta** desde novembro. O analisador e o compilador passaram a rodar **dentro do seu navegador**, sem esperar um servidor. Ela também aceita qualquer pacote do pub.dev, a loja de pacotes do Dart, e mais de um arquivo por projeto. Na versão antiga, só entravam alguns pacotes escolhidos.

## Para que serve, e para que não

| Situação | DartPad |
| --- | --- |
| Entender uma dúvida de linguagem | Perfeito |
| Testar uma peça de tela isolada | Perfeito |
| Mandar um exemplo para um colega | Muito bom |
| Câmera, GPS, notificação | Não: ali não há celular |
| Ler e gravar arquivos no disco | Não: o navegador não deixa |
| Um aplicativo com vinte telas | Não: [instale o Flutter](/conceitos/instalar-o-flutter) |

> [!sim] Use junto com esta trilha
>
> Quase todo exemplo dos módulos de Dart cabe inteiro nele. Copie, rode e mude uma coisa por vez. Quem só lê esquece; quem quebra o exemplo entende.

> [!nao] Colar código do trabalho
>
> O aviso de privacidade do DartPad diz que o que você digita **pode ser enviado** aos servidores do Google e guardado por até 60 dias. Chave de acesso, senha e dado de cliente não entram ali.

> [!atencao] Também dá no terminal
>
> Com o Flutter instalado, um teste rápido não pede arquivo. Desde o Dart 3.14, `dart run -e 'void main() => print(7 ~/ 2);'` roda o texto entre aspas e mostra `3`. Repare que o programa precisa estar completo, com `main`.
