> [!definicao]
>
> Um **hook** (gancho) é uma função chamada no `build` que **guarda algo entre uma montagem e outra** e cuida de descartar no fim. O pacote **`flutter_hooks`** traz a ideia do React para o Flutter. Em vez de criar o controlador no `initState` e descartá-lo no `dispose`, você escreve uma linha: `useTextEditingController()`.

> [!analogia] O porta-comprimidos da semana
>
> O **porta-comprimidos** tem uma casinha para cada dia. Você não escreve o nome do remédio em lugar nenhum: sabe que segunda é a **primeira** casa e terça é a **segunda**. Funciona muito bem enquanto a ordem for a mesma. Pule uma casa, e a partir dali **todos os remédios trocam de dia**. Os hooks também são guardados por posição, e a regra mais importante deles vem daí.

```animacao
porta-comprimidos-fl
```

## Antes e depois

Um campo de busca com o seu controlador, do jeito comum, pede uma classe a mais:

```dart comum.dart
import 'package:material_ui/material_ui.dart';

class BuscaComum extends StatefulWidget {
  const BuscaComum({super.key});

  @override
  State<BuscaComum> createState() => _BuscaComumState();
}

class _BuscaComumState extends State<BuscaComum> {
  final campo = TextEditingController();
  bool soLivres = false;

  @override
  void dispose() {
    campo.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      TextField(controller: campo),
      Switch(
        value: soLivres,
        onChanged: (valor) => setState(() => soLivres = valor),
      ),
    ],
  );
}
```

```bash
flutter pub add flutter_hooks
```

```dart busca.dart
import 'package:flutter_hooks/flutter_hooks.dart';
import 'package:material_ui/material_ui.dart';

class Busca extends HookWidget {
  const Busca({super.key});

  @override
  Widget build(BuildContext context) {
    final campo = useTextEditingController();
    final soLivres = useState(false);

    return Column(
      children: [
        TextField(controller: campo),
        Switch(
          value: soLivres.value,
          onChanged: (valor) => soLivres.value = valor,
        ),
      ],
    );
  }
}
```

O **`HookWidget`** é um `StatelessWidget` com as casinhas. O controlador é o mesmo em todas as montagens, e é descartado quando o widget sai da tela. O `useState` devolve um [`ValueNotifier`](/conceitos/setstate-e-valuenotifier-no-flutter), e trocar o `value` refaz o widget **inteiro**, como um `setState`.

```text
Mesmo controlador depois de refazer: sim, texto "mar"
Depois de sair da tela: A TextEditingController was used after being disposed.
```

## Os que você mais vai usar

| Hook | Faz |
| --- | --- |
| `useState(0)` | Guarda um valor e refaz o widget na troca |
| `useEffect(função, [chaves])` | Roda na entrada e quando uma chave muda |
| `useMemoized(função, [chaves])` | Guarda o resultado de uma conta |
| `useTextEditingController`, `useScrollController`, `useFocusNode` | Criam e descartam |
| `useAnimationController` | Idem, com o `vsync` resolvido |
| `useListenable(objeto)` | Refaz quando o objeto avisa |
| `useDebounced(valor, tempo)` | O valor, depois que ele para de mudar |

O **`useEffect`** junta entrada e saída no mesmo lugar. A função que ele devolve é a limpeza:

```dart efeito.dart
import 'package:flutter/widgets.dart';
import 'package:flutter_hooks/flutter_hooks.dart';

class Sala extends HookWidget {
  const Sala({super.key, required this.id, required this.registrar});

  final int id;
  final void Function(String) registrar;

  @override
  Widget build(BuildContext context) {
    useEffect(() {
      registrar('entrou na sala $id');
      return () => registrar('saiu da sala $id');
    }, [id]);
    return const SizedBox();
  }
}
```

A lista no fim são as **chaves**. O efeito só roda de novo se uma delas mudar. Montamos com a sala 1, montamos de novo com a 1, trocamos para a 2 e tiramos da tela:

```text
entrou na sala 1
entrou na sala 2
saiu da sala 1
saiu da sala 2
```

A segunda montagem não fez nada, porque a chave era a mesma. E repare na troca: ele **entrou na sala 2 antes de sair da 1**. No React é o contrário. Se as duas salas disputam o mesmo recurso, como uma conexão única, solte o antigo dentro do próprio efeito, antes de pedir o novo.

Com `[]`, roda uma vez. **Sem a lista**, roda em toda montagem, o que quase nunca é o que se quer.

## A regra da ordem

O widget não sabe o nome dos seus hooks. Ele sabe que o primeiro é o controlador e que o segundo é o interruptor. Por isso:

- Chame-os sempre no `build`, no começo, **todos e na mesma ordem**.
- Nunca dentro de `if`, de laço ou de uma função de toque.

Veja um hook dentro de um `if`, quando a condição muda:

```text
Bad state: Type mismatch between hooks:
- previous hook: _StateHook<String>
- new hook: _StateHook<int>
```

Ele esperava um tipo de hook naquela posição e encontrou outro. Com dois hooks do **mesmo tipo**, é pior: não há erro nenhum. No nosso teste, com `useState(5)` dentro do `if` e `useState(0)` depois dele, o contador que marcava 0 passou a mostrar 5.

## A busca que se repete

O engano mais comum:

```dart
final livros = useFuture(buscarLivros()); // busca a cada montagem
```

A cada montagem, `buscarLivros()` cria um `Future` **novo**. Quando ele termina, o widget se refaz, e a busca começa outra vez. É a mesma armadilha do [FutureBuilder](/conceitos/builder-futurebuilder-e-streambuilder-no-flutter). Guarde o `Future`:

```dart
final pedido = useMemoized(() => buscarLivros(termo), [termo]);
final livros = useFuture(pedido);
```

Contamos por dois segundos, com uma busca que leva 100 ms:

```text
sem useMemoized: buscas: 21
com useMemoized: buscas: 1
```

## Um hook seu

É uma função com nome começado por `use`, que chama outros hooks. Aqui, a busca que espera a pessoa parar de digitar:

```dart use_termo.dart
import 'package:flutter/widgets.dart';
import 'package:flutter_hooks/flutter_hooks.dart';

({TextEditingController campo, String termo}) useTermoDeBusca() {
  final campo = useTextEditingController();
  final texto = useValueListenable(campo).text;
  final parado = useDebounced(texto, const Duration(milliseconds: 400));
  return (campo: campo, termo: parado ?? '');
}
```


Digitando “mar” letra por letra, o termo passa de “” direto para “mar”. Qualquer tela usa isso com uma linha, e o controlador e o temporizador se limpam sozinhos. É aqui que os hooks brilham: **reaproveitar lógica com começo e fim**, que um [mixin](/conceitos/heranca-interfaces-e-mixins-em-dart) só resolve pela metade.

## Vale adotar?

- **Sim**, se as telas têm muitos controladores, animações e assinaturas.
- **Talvez não**, se o time nunca viu a ideia: a regra da ordem precisa entrar na revisão de código. O pacote não faz parte do Flutter.
- Hooks cuidam do **estado da tela**. Para o que várias telas usam, continue com um [gerenciador de estado](/conceitos/comparar-as-opcoes-no-flutter). O `hooks_riverpod` junta os dois em um widget só, o `HookConsumerWidget`.

> [!nao] Abas e carrosséis mudaram de pacote
>
> Com a separação do Material, `useTabController`, `useSearchController` e `useCarouselController` ficaram obsoletos no `flutter_hooks` 0.21.4. As versões novas estão no `material_hooks`, e a do Cupertino, no `cupertino_hooks`.
