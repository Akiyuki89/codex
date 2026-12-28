> [!definicao]
>
> Depois do login, o servidor entrega dois textos secretos. O **token de acesso** (_access token_) acompanha cada pedido e vence em minutos. O **token de renovação** (_refresh token_) fica guardado, dura semanas e serve para **uma coisa só**: pedir um token de acesso novo. Trocar um pelo outro sem a pessoa perceber é trabalho do aplicativo.

> [!analogia] A pulseira do parque
>
> Na entrada do parque, você ganha uma **pulseira** e um **cupom**. A pulseira abre todos os brinquedos, mas a cor vale só por aquela hora: se alguém a achar no chão, logo não serve. O cupom fica no bolso, e nenhum brinquedo o aceita. Quando a cor vence, você vai ao **guichê**, entrega o cupom e sai com pulseira nova e cupom novo. E a família não vai em cinco à mesma fila: vai **um**, e os outros esperam.

```animacao
pulseira-do-parque-fl
```

## Por que dois

Se houvesse um só e ele durasse um mês, quem o copiasse teria um mês de acesso. Com dois, o que circula em todos os pedidos vence logo. O que dura muito aparece em **um endereço só**, e o servidor pode cancelá-lo. É assim que funciona o “sair de todos os aparelhos”.

## Guardar

Quem renova precisa ler e gravar os tokens. Dê a isso um tipo próprio, sem dizer **onde** ficam:

```dart sessao.dart
class Tokens {
  const Tokens({required this.acesso, required this.renovacao});

  final String acesso;
  final String renovacao;
}

abstract interface class CofreDeTokens {
  Future<Tokens?> ler();
  Future<void> guardar(Tokens tokens);
  Future<void> limpar();
}
```

No aplicativo, o cofre usa o [armazenamento seguro do sistema](/conceitos/dados-sensiveis-no-flutter). No teste, uma variável.

## A cabine que renova

```dart autentica.dart
import 'package:dio/dio.dart';

import 'sessao.dart';

class Autentica extends QueuedInterceptor {
  Autentica({
    required this.cofre,
    required this.renovador,
    required this.aoPerderSessao,
  });

  final CofreDeTokens cofre;

  /// Um Dio separado, SEM este interceptador.
  final Dio renovador;
  final void Function() aoPerderSessao;

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final tokens = await cofre.ler();
    if (tokens != null) _vestir(options, tokens);
    handler.next(options);
  }

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final pedido = err.requestOptions;
    if (err.response?.statusCode != 401 || pedido.extra['refeito'] == true) {
      return handler.next(err);
    }
    try {
      final novos = await _tokensNovos(pedido);
      if (novos == null) return handler.next(err);
      _vestir(pedido, novos);
      pedido.extra['refeito'] = true;
      handler.resolve(await renovador.fetch<dynamic>(pedido));
    } on DioException catch (falha) {
      handler.next(falha);
    }
  }

  Future<Tokens?> _tokensNovos(RequestOptions pedido) async {
    final guardados = await cofre.ler();
    if (guardados == null) return null;

    // Outro pedido já renovou enquanto este esperava na fila?
    final usado = pedido.headers['Authorization'];
    if (usado != 'Bearer ${guardados.acesso}') return guardados;

    try {
      final r = await renovador.post<Map<String, dynamic>>(
        '/sessao/renovar',
        data: {'renovacao': guardados.renovacao},
      );
      final novos = Tokens(
        acesso: r.data!['acesso'] as String,
        renovacao: r.data!['renovacao'] as String,
      );
      await cofre.guardar(novos);
      return novos;
    } on DioException catch (falha) {
      final recusado = falha.response?.statusCode;
      if (recusado != 400 && recusado != 401) rethrow;
      await cofre.limpar();
      aoPerderSessao();
      return null;
    }
  }

  void _vestir(RequestOptions options, Tokens tokens) =>
      options.headers['Authorization'] = 'Bearer ${tokens.acesso}';
}
```

É o código mais denso deste módulo. Quatro decisões merecem atenção:

1. **`QueuedInterceptor`** põe os erros em **fila**. Cinco pedidos voltam com 401, e só um está dentro do `onError` por vez.
2. **“Outro já renovou?”** O segundo da fila compara o token que **ele usou** com o que está guardado. São diferentes: alguém já foi ao guichê. Ele só refaz o próprio pedido.
3. **`renovador`** é outro `Dio`. Se fosse o mesmo, um 401 na renovação entraria na fila atrás de si mesmo, e tudo travaria.
4. **`refeito`** impede o laço. Se o servidor recusar até o token novo, o erro segue para a tela.

A montagem:

```dart
import 'package:dio/dio.dart';

import 'autentica.dart';
import 'sessao.dart';

Dio criarDio(CofreDeTokens cofre, void Function() aoPerderSessao) {
  final opcoes = BaseOptions(
    baseUrl: 'https://api.sebinho.exemplo',
    connectTimeout: const Duration(seconds: 5),
  );
  return Dio(opcoes)
    ..interceptors.add(
      Autentica(
        cofre: cofre,
        renovador: Dio(opcoes),
        aoPerderSessao: aoPerderSessao,
      ),
    );
}
```

## A prova dos cinco pedidos

A tela inicial faz cinco pedidos de uma vez, e o token venceu durante a noite. O servidor de teste aceita cada token de renovação **uma única vez**, como manda a prática atual. Ao lado, o mesmo código com `Interceptor` comum e sem a pergunta “outro já renovou?”:


```text
Sem fila               renovações: 5, pedidos certos: 1 de 5, sessão perdida: sim
Com fila               renovações: 1, pedidos certos: 5 de 5, sessão perdida: não
Renovar deu erro 503   renovações: 5, pedidos certos: 0 de 5, sessão perdida: não
```

Sem a fila, a pessoa abre o aplicativo e é **mandada para o login** sem ter feito nada. É um defeito que só aparece com vários pedidos juntos e token vencido, e por isso passa nos testes à mão.

A última linha mostra a outra regra: o guichê estava fora do ar. Os pedidos falharam, e a sessão **ficou**. Só um “não” explícito, 400 ou 401, joga o cupom fora.

## Entrar e sair

- **Entrar**: mande usuário e senha uma vez, guarde os dois tokens e avise a sessão. A senha nunca é guardada.
- **Abrir de novo**: há token de renovação no cofre? Considere a pessoa dentro e deixe o primeiro 401 resolver o resto.
- **Sair**: avise o servidor para cancelar o token de renovação, limpe o cofre **e os dados da pessoa** guardados no aparelho.

As telas mudam porque a [sessão avisa o roteador](/conceitos/rotas-protegidas-por-login-no-flutter).

Para entrar com Google, Apple ou a conta da empresa, o caminho é abrir o **navegador do sistema** e receber um código de volta. Pedir essas senhas dentro do aplicativo é proibido por esses serviços e ensina a pessoa a cair em golpe. O roteiro com os nomes técnicos está em [login com OAuth e PKCE](/conceitos/login-com-oauth-e-pkce-no-react-native), e vale igual aqui.

> [!sim] Renove antes de vencer, se souber a hora
>
> O servidor costuma dizer em quantos segundos o token vence. Renovar no `onRequest`, um minuto antes, poupa a ida e volta do 401. Mantenha o caminho do 401 mesmo assim: o relógio do aparelho pode estar errado.

> [!nao] Decidir permissões lendo o token
>
> Dá para abrir o token e ver “administrador”. Use para esconder um botão, no máximo. Quem confere a permissão é o servidor, em cada pedido.

> [!atencao] Dois isolates, dois guichês
>
> A fila vale dentro de **um** isolate. Uma [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-flutter) roda em outro, com outro Dio. As duas podem renovar juntas, e a que chegar depois invalida a sessão. Muitos servidores dão alguns segundos de tolerância ao token antigo justamente por isso. Pergunte se o seu dá.
