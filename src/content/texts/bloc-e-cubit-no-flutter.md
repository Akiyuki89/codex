> [!definicao]
>
> **Bloc** é uma biblioteca em que a tela não mexe nos dados. Ela faz um **pedido** e recebe um **estado** pronto para desenhar. Há dois tamanhos. No **Cubit**, o pedido é uma chamada de método. No **Bloc**, o pedido é um objeto, o **evento**, que pode ser registrado, posto em fila ou descartado.

> [!analogia] As janelas do drive-thru
>
> Você não entra na cozinha. Fala o pedido na **primeira janela** e recebe a bandeja na **última**. No meio, a cozinha trabalha como quiser. Cada pedido vira um **papelzinho** pendurado: dá para saber o que foi pedido, em que ordem, e o que saiu por causa dele. Em uma barraca pequena, basta falar com o dono no balcão. Esse é o Cubit.

```animacao
janelas-do-drive-thru-fl
```

## Cubit

```bash
flutter pub add flutter_bloc
```

```dart cesta_cubit.dart
import 'package:flutter_bloc/flutter_bloc.dart';

class CestaCubit extends Cubit<List<String>> {
  CestaCubit() : super(const []);

  static const limite = 3;

  void incluir(String titulo) {
    if (state.length >= limite || state.contains(titulo)) return;
    emit([...state, titulo]);
  }
}
```

`Cubit<List<String>>` diz o tipo do estado, e o `super` dá o estado inicial. **`emit`** publica um estado novo. `state` é o atual, só para leitura.

## Na tela

```dart tela.dart
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

import 'cesta_cubit.dart';

class TelaDaCesta extends StatelessWidget {
  const TelaDaCesta({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) => CestaCubit(),
      child: BlocListener<CestaCubit, List<String>>(
        listenWhen: (antes, agora) => agora.length == CestaCubit.limite,
        listener: (context, estado) => ScaffoldMessenger.of(
          context,
        ).showSnackBar(const SnackBar(content: Text('Cesta cheia'))),
        child: BlocBuilder<CestaCubit, List<String>>(
          builder: (context, estado) => TextButton(
            onPressed: () =>
                context.read<CestaCubit>().incluir('Livro ${estado.length + 1}'),
            child: Text('${estado.length} na cesta'),
          ),
        ),
      ),
    );
  }
}
```

| Widget | Faz |
| --- | --- |
| `BlocProvider` | Cria, oferece aos de baixo e **fecha** ao sair |
| `BlocBuilder` | Desenha a cada estado |
| `BlocListener` | Reage **uma vez** por estado: aviso, navegação |
| `BlocConsumer` | Os dois juntos |
| `BlocSelector` | Desenha só quando um pedaço muda |

```text
Toque 1: 1 na cesta, aviso: não
Toque 2: 2 na cesta, aviso: não
Toque 3: 3 na cesta, aviso: sim
Toque 4: 3 na cesta, aviso: não
```

O aviso veio no terceiro. No quarto toque nada foi emitido, e ele não voltou. Se o aviso estivesse no `BlocBuilder`, repetiria a cada montagem da tela.

## Bloc: o pedido vira objeto

Na busca, interessa **o que fazer com os pedidos** que chegam um atrás do outro. Aí o Bloc compensa:

```dart busca_bloc.dart
import 'package:bloc_concurrency/bloc_concurrency.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

sealed class EventoDaBusca {}

class TermoMudou extends EventoDaBusca {
  TermoMudou(this.termo);

  final String termo;
}

sealed class EstadoDaBusca {}

class Parada extends EstadoDaBusca {}

class Buscando extends EstadoDaBusca {}

class Achou extends EstadoDaBusca {
  Achou(this.livros);

  final List<String> livros;
}

typedef Procurar = Future<List<String>> Function(String termo);

class BuscaBloc extends Bloc<EventoDaBusca, EstadoDaBusca> {
  BuscaBloc(this._procurar) : super(Parada()) {
    on<TermoMudou>(_aoMudar, transformer: restartable());
  }

  final Procurar _procurar;

  Future<void> _aoMudar(TermoMudou evento, Emitter<EstadoDaBusca> emit) async {
    emit(Buscando());
    emit(Achou(await _procurar(evento.termo)));
  }
}
```

Para caber aqui, faltou o estado de falha: em um aplicativo, ele é [obrigatório](/conceitos/estados-de-espera-erro-e-sucesso-no-flutter).

A tela faz `bloc.add(TermoMudou('mar'))`. O **`on<TermoMudou>`** diz quem atende. O **`transformer`** diz o que fazer quando chega outro pedido antes do fim. As opções prontas estão no pacote `bloc_concurrency`:

| Regra | O pedido novo | Serve para |
| --- | --- | --- |
| `concurrent()` (o padrão) | Roda junto com os outros | Pedidos sem relação |
| `sequential()` | Espera a vez | Gravações em ordem |
| `droppable()` | É ignorado | Botão tocado duas vezes |
| `restartable()` | Cancela o anterior | Busca enquanto digita |

Os pedidos “m”, “ma” e “mar” em seguida, com o primeiro sendo o mais lento:

```text
concurrent   terminou em resultado de "m" (3 emitidos)
restartable  terminou em resultado de "mar" (1 emitido)
```

Sem a regra, a tela terminou com o resultado errado. Cancelar aqui quer dizer que os `emit` do pedido velho são ignorados. O pedido de rede em si continua até o fim, a não ser que você também o [cancele](/conceitos/cancelar-e-limitar-o-tempo-em-dart).

## O rastro

Todo Bloc e Cubit passa por um **`BlocObserver`**. Um lugar só para registrar o aplicativo inteiro:

```dart rastro.dart
import 'package:flutter_bloc/flutter_bloc.dart';

class Rastro extends BlocObserver {
  @override
  void onTransition(
    Bloc<dynamic, dynamic> bloc,
    Transition<dynamic, dynamic> transition,
  ) {
    super.onTransition(bloc, transition);
    final Transition(:event, :currentState, :nextState) = transition;
    print(
      '${event.runtimeType}: '
      '${currentState.runtimeType} > ${nextState.runtimeType}',
    );
  }
}
```

```text
TermoMudou: Parada > Buscando
TermoMudou: Buscando > Achou
```

Ligue com `Bloc.observer = Rastro();`, antes do `runApp`. No Cubit não há evento, então o que existe é o `onChange`, com o antes e o depois. Cuidado com dados pessoais no registro.

## Quando a tela não muda

O `emit` compara com `==`. Dois casos opostos:

- **Classe sem `==`.** Dois estados com o mesmo conteúdo contam como diferentes, e a tela se refaz à toa. Use [Equatable ou Freezed](/conceitos/imutabilidade-e-copywith-no-flutter).
- **Mudou por dentro.** `state.add(titulo); emit(state);` publica a **mesma** lista, e a tela não fica sabendo. Com uma maldade: a **primeira** emissão de um Cubit passa sempre, mesmo que seja igual. O defeito parece funcionar uma vez:

```text
Inclusão 1: 1 na lista, estados publicados: 1
Inclusão 2: 2 na lista, estados publicados: 1
Inclusão 3: 3 na lista, estados publicados: 1
```

E um erro: chamar `emit` depois do `close`. Se a tela fechou durante um `await`, o Cubit acusa `Cannot emit new states after calling close`. Confira `if (isClosed) return;` antes.

> [!sim] Qual dos dois?
>
> Cubit para quase tudo. Bloc quando a ordem dos pedidos importa, quando o mesmo pedido vem de vários lugares ou quando o time precisa do rastro. Os dois convivem, e os widgets são os mesmos.
