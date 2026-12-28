> [!definicao]
>
> **Hot reload** (recarga a quente) injeta o código novo no aplicativo **que já está aberto** e redesenha a tela, **mantendo** o que ele lembra. **Hot restart** (reinício a quente) também troca o código, mas **recomeça** do `main`, com a memória limpa.

> [!analogia] Trocar a toalha sem tirar os pratos
>
> O mágico puxa a toalha, e os pratos ficam no lugar. Põe outra toalha por baixo, e o jantar continua de onde estava. Isso é o hot reload: muda a toalha, que é o código, e ficam os pratos, que são o que a tela lembra. O hot restart é tirar a mesa e **pôr tudo de novo**. Demora um pouco mais, e às vezes é necessário.

```animacao
toalha-sem-tirar-pratos-fl
```

## Usar

Com `flutter run` aberto no terminal:

| Tecla | Faz |
| --- | --- |
| `r` | Hot reload |
| `R` | Hot restart |
| `q` | Fecha |

No VS Code e no Android Studio, salvar o arquivo já faz o hot reload.

## O que aconteceu em um teste real

Preparamos uma peça que avisa a cada passo:

```dart lib/main.dart
import 'package:flutter/widgets.dart';

final aviso = 'Bem-vindo';

void main() {
  print('main() executou');
  runApp(const Sebinho());
}

class Sebinho extends StatefulWidget {
  const Sebinho({super.key});

  @override
  State<Sebinho> createState() => _SebinhoState();
}

class _SebinhoState extends State<Sebinho> {
  int toques = 0;

  @override
  void initState() {
    super.initState();
    print('initState() executou');
    toques = 3;
  }

  @override
  Widget build(BuildContext context) {
    print('build: titulo=Sebinho aviso=$aviso toques=$toques');
    return const SizedBox();
  }
}
```

Com ela rodando, trocamos **duas** coisas: `titulo=Sebinho` virou `titulo=SEBINHO`, e `'Bem-vindo'` virou `'Oi'`. Apertamos `r` e, depois, `R`:

```text Saída do flutter run
main() executou
initState() executou
build: titulo=Sebinho aviso=Bem-vindo toques=3

Performing hot reload...
build: titulo=SEBINHO aviso=Bem-vindo toques=3
Reloaded 1 of 483 libraries in 97ms (compile: 21 ms, reload: 42 ms, reassemble: 20 ms).

Performing hot restart...
main() executou
Restarted application in 175ms.
initState() executou
build: titulo=SEBINHO aviso=Oi toques=3
```

No **reload**, só o `build` rodou. O título mudou, porque mora dentro do `build`. O `aviso` **continuou velho**: é uma variável global, já tinha sido lida, e o reload não recalcula o que já existe.

No **restart**, tudo recomeçou, e o “Oi” apareceu.

## Quando o reload não basta

| Você mudou… | Precisa de |
| --- | --- |
| Texto, cor, layout, uma função | Hot reload |
| `main`, `initState` | Hot restart |
| O valor inicial de uma global ou de um campo `static` | Hot restart |
| Um `enum` que virou classe, ou os tipos `<T>` de uma classe | Hot restart |
| `pubspec.yaml`, Kotlin, Swift, ícone, permissão | Parar e rodar de novo |

## Por que é possível

Durante o desenvolvimento, o aplicativo roda com o tradutor junto, o [JIT](/conceitos/como-o-dart-e-compilado). O `r` recompila só os arquivos alterados, manda para o aparelho, troca as classes na memória e pede ao Flutter que redesenhe. Os **dados** ficam onde estavam.

No aplicativo da loja não há tradutor. Logo, lá não existe hot reload.

> [!sim] Na dúvida, aperte R
>
> Se o resultado parece impossível, reinicie antes de caçar o defeito. Código novo com memória velha cria situações que nenhum usuário verá.

> [!nao] Confiar só no reload antes de entregar
>
> Você ficou uma hora na mesma tela, com dados de uma hora atrás. Feche, abra do zero e percorra o caminho inteiro.

> [!atencao] const recarrega
>
> Se `aviso` fosse `const`, o reload teria mostrado “Oi”. Uma constante não fica guardada em um lugar: o valor dela é copiado para onde é usada. Mais um motivo para preferir [const](/conceitos/variaveis-final-e-const-em-dart) quando o valor é fixo.
