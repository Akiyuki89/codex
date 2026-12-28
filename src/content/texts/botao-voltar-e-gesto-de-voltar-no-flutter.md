> [!definicao]
>
> A pessoa volta de vários jeitos: a **seta** da barra, o **botão** do Android, o **gesto** a partir da borda. **`PopScope`** é o widget que decide, para todos eles, se a tela **pode** fechar, e avisa quando alguém tentou.

> [!analogia] A porta que pergunta pelo fogão
>
> A porta de casa abre sempre, sem conversa. Só há uma exceção: se o **fogão estiver aceso**, ela pergunta: “vai sair assim?”. Você pode dizer que sim. Uma porta que perguntasse **toda vez** seria trocada em uma semana. E uma que não deixasse sair de jeito nenhum seria uma cela.

```animacao
porta-e-fogao-fl
```

## Perguntar só quando há rascunho

```dart recado.dart
import 'package:material_ui/material_ui.dart';

class NovoRecado extends StatefulWidget {
  const NovoRecado({super.key});

  @override
  State<NovoRecado> createState() => _NovoRecadoState();
}

class _NovoRecadoState extends State<NovoRecado> {
  bool _temRascunho = false;

  Future<void> _perguntar() async {
    final sair = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Descartar o recado?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Continuar escrevendo'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Descartar'),
          ),
        ],
      ),
    );
    if (sair == true && mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_temRascunho,
      onPopInvokedWithResult: (fechou, resultado) {
        if (!fechou) _perguntar();
      },
      child: Scaffold(
        appBar: AppBar(title: const Text('Novo recado')),
        body: TextField(
          onChanged: (texto) {
            final tem = texto.isNotEmpty;
            if (tem != _temRascunho) setState(() => _temRascunho = tem);
          },
        ),
      ),
    );
  }
}
```

- **`canPop`** é respondido **antes** de alguém tentar. Com `true`, a tela fecha normalmente.
- **`onPopInvokedWithResult`** roda depois da tentativa. O primeiro valor diz se **fechou**. Se não, é a hora de perguntar.
- O `Navigator.of(context).pop()` do fim fecha **sem** consultar o `canPop`: é uma ordem do código.

```text
Em branco, botão do sistema:   saiu
Com texto, botão do sistema:   perguntou
  Continuar escrevendo:        continua no recado
Com texto, seta da barra:      perguntou
  Descartar:                   saiu
```

A seta da barra e o botão do sistema passaram pela **mesma** porta.

## Por que a resposta vem antes

O antigo `WillPopScope` era consultado **na hora**: “posso fechar?”. O Android mudou o jogo com o **gesto preditivo**. A pessoa começa a puxar a borda e já **vê** a tela de trás, encolhida, antes de soltar o dedo. Ela pode desistir no meio.

Para desenhar essa prévia, o sistema precisa saber, desde o primeiro milímetro, se a tela vai fechar. Por isso o `canPop` é um valor pronto, e não uma pergunta. E por isso o exemplo o mantém atualizado a cada mudança no texto.

O gesto preditivo existe desde o Android 13. Do Android 16 em diante, já vem ligado para o aplicativo que mira a API 36 ou mais nova. Nos anteriores, ele pede uma linha em `android/app/src/main/AndroidManifest.xml`:

```html android/app/src/main/AndroidManifest.xml
<application android:enableOnBackInvokedCallback="true">
```

## No iPhone

O gesto de arrastar da borda esquerda já funciona nas rotas do Flutter. Com **`canPop: false`**, ele **desliga**: a pessoa puxa, e nada se move. O `onPopInvokedWithResult` não é chamado pelo gesto, então o diálogo não aparece. Ela precisa tocar na seta. É mais um motivo para só bloquear quando há rascunho.

## Sair do aplicativo

Na primeira tela, o botão de voltar do Android fecha o aplicativo. O “toque de novo para sair” foi moda, e hoje atrapalha: quebra a prévia do sistema e irrita. O rascunho salvo sozinho resolve melhor que a pergunta.

> [!sim] Salve em vez de perguntar
>
> Guardar o rascunho a cada pausa e reabrir com ele elimina o diálogo, o bloqueio e o medo. Pergunte só quando salvar não for possível.

> [!nao] Bloquear durante um envio
>
> `canPop: false` enquanto o pedido está a caminho prende a pessoa se a rede cair. Deixe sair, e termine o envio [em segundo plano](/conceitos/fila-de-acoes-pendentes-no-flutter).

> [!atencao] Um Navigator dentro do outro
>
> Com [abas](/conceitos/abas-e-rotas-aninhadas-no-flutter), o botão do sistema deve fechar primeiro a tela **de dentro** da aba. O go_router já cuida disso. Se você montou os `Navigator` à mão, use **`NavigatorPopHandler`** em volta do de dentro.
