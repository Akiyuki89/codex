> [!definicao]
>
> O **`shared_preferences`** guarda pares de **chave e valor** no aparelho: `tema` → `escuro`. Os valores continuam lá quando o aplicativo fecha. Ele aceita `String`, `int`, `double`, `bool` e lista de textos. Foi feito para **preferências**, e não para os dados do aplicativo.

> [!analogia] A regulagem do banco do carro
>
> Cada motorista deixa o banco **do seu jeito**: distância, altura, encosto. São meia dúzia de ajustes. O carro lembra deles, e basta entrar para sair dirigindo. Se a regulagem se perder, ninguém fica sem carro: ajusta-se de novo em dez segundos. Agora, ninguém guarda os documentos do carro **dentro da regulagem do banco**. Isso é para o porta-luvas com chave.

```animacao
banco-do-carro-fl
```

## Guardar e ler

```bash
flutter pub add shared_preferences
```

```dart lembrar_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:shared_preferences_platform_interface/in_memory_shared_preferences_async.dart';
import 'package:shared_preferences_platform_interface/shared_preferences_async_platform_interface.dart';

void main() {
  test('lembra entre uma leitura e outra', () async {
    SharedPreferencesAsyncPlatform.instance =
        InMemorySharedPreferencesAsync.empty();

    final guardados = SharedPreferencesAsync();
    print(await guardados.getString('tema'));

    await guardados.setString('tema', 'escuro');
    print(await guardados.getString('tema'));

    await guardados.remove('tema');
    print(await guardados.getString('tema'));
  });
}
```

```text
null
escuro
null
```

O teste não tem aparelho, e por isso instala, na primeira linha, a **versão de memória** que o próprio pacote traz. No aplicativo, essa linha não existe.

O que nunca foi guardado volta como **`null`**. Decidir o que isso significa é com você, e o melhor lugar para decidir é um só.

## Três versões, duas boas

O pacote carrega três classes, e quase todo tutorial mostra a mais velha.

| Classe | Ler | Quando |
| --- | --- | --- |
| `SharedPreferences` | Direto, depois do `getInstance()` | Só em código antigo. Será marcada como obsoleta |
| **`SharedPreferencesAsync`** | Com `await`, sempre | O valor também muda fora desta parte do aplicativo |
| **`SharedPreferencesWithCache`** | Direto, depois de criada | Ler dentro do `build`, sem espera |

A diferença é o **cache**. A primeira e a terceira copiam tudo para a memória na abertura e leem da cópia. É rápido, com um risco: uma [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-flutter) roda em outro isolate, com **outra cópia**. Ela muda o valor, e a tela continua vendo o antigo. A versão `Async` vai buscar toda vez.

## Uma classe para as escolhas

Chaves espalhadas viram `'tema'` em uma tela e `'Tema'` em outra. Junte tudo:

```dart preferencias.dart
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

class Preferencias extends ChangeNotifier {
  Preferencias._(this._guardados);

  static const _tema = 'tema';
  static const _letra = 'escala_da_letra';

  static Future<Preferencias> abrir() async => Preferencias._(
    await SharedPreferencesWithCache.create(
      cacheOptions: const SharedPreferencesWithCacheOptions(
        allowList: {_tema, _letra},
      ),
    ),
  );

  final SharedPreferencesWithCache _guardados;

  ThemeMode get tema =>
      ThemeMode.values.asNameMap()[_guardados.getString(_tema)] ??
      ThemeMode.system;

  double get escalaDaLetra =>
      (_guardados.getDouble(_letra) ?? 1).clamp(0.8, 2);

  Future<void> trocarTema(ThemeMode novo) async {
    await _guardados.setString(_tema, novo.name);
    notifyListeners();
  }

  Future<void> trocarEscala(double nova) async {
    await _guardados.setDouble(_letra, nova);
    notifyListeners();
  }
}
```

- **`allowList`** diz quais chaves existem. Usar outra é erro na hora, o que pega a chave mal digitada.
- O tema é guardado pelo **nome**, e não pela posição no enum. Se alguém inserir uma opção no meio, as posições mudam, e os nomes ficam.
- **`?? ThemeMode.system`** cobre a primeira vez e também um nome que não existe mais.
- O `clamp` impede que um valor estranho deixe a letra invisível.

```text
Primeira abertura: system, letra 1.0
Abriu de novo:     dark, letra 1.3 (2 avisos à tela)
Mudou por fora:    a cópia ainda diz dark
Abriu outra vez:   nome desconhecido vira system
```

A terceira linha mostra o risco do cache na prática.

No `main`, abra antes de desenhar, e o aplicativo já nasce no tema certo, sem piscar:

```dart
import 'package:material_ui/material_ui.dart';

import 'preferencias.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final preferencias = await Preferencias.abrir();
  runApp(
    ListenableBuilder(
      listenable: preferencias,
      builder: (_, _) => MaterialApp(
        theme: ThemeData.light(),
        darkTheme: ThemeData.dark(),
        themeMode: preferencias.tema,
        home: const Placeholder(),
      ),
    ),
  );
}
```

O `ensureInitialized` é obrigatório quando se usa um recurso do aparelho **antes** do `runApp`.

## Vindo da classe antiga

As versões novas **não enxergam** o que a antiga guardou. No Android, até o arquivo é outro. Trocar a classe sem cuidado apaga, na prática, a configuração de todo mundo. O pacote traz uma função que copia uma vez só: `migrateLegacySharedPreferencesToSharedPreferencesAsyncIfNecessary`. Chame-a na abertura, antes da primeira leitura.

> [!sim] Escolhas que a pessoa refaz em segundos
>
> Tema, idioma, ordem da lista, “já viu a apresentação”. Perder é chato, e nada mais.

> [!nao] Guardar uma lista de livros em texto
>
> Funciona com dez. Com mil, cada mudança regrava **tudo**, e não dá para procurar. Isso é trabalho de [banco](/conceitos/banco-local-com-drift).

> [!atencao] Gravou não é garantido
>
> A documentação avisa: quando o `await` termina, o valor pode **ainda não** ter chegado ao disco. Se o sistema matar o aplicativo naquele instante, perde-se a última escolha. Por isso ele não serve para nada crítico, como “a reserva já foi enviada”.
