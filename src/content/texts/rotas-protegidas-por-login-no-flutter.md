> [!definicao]
>
> **Rota protegida** é a que só abre para quem **entrou na conta**. No go_router, a regra mora no **`redirect`**: uma função consultada antes de cada tela, que responde “pode passar” ou “vá para tal lugar”.

> [!analogia] A recepção do clube
>
> Há uma **recepção** só, na entrada. Ela confere a carteirinha e deixa passar, ou manda para o balcão de cadastro. Ninguém põe um porteiro em cada sala. E a boa recepcionista **anota aonde você ia**: “era a piscina, não é?”. Feito o cadastro, ela o leva à piscina, e não de volta à porta da rua.

```animacao
recepcao-do-clube-fl
```

## A sessão

Um objeto sabe se alguém entrou e [avisa quando isso muda](/conceitos/changenotifier-e-listenablebuilder-no-flutter):

```dart sessao.dart
import 'package:flutter/foundation.dart';

class Sessao extends ChangeNotifier {
  bool _entrou = false;
  bool get entrou => _entrou;

  void entrar() {
    _entrou = true;
    notifyListeners();
  }

  void sair() {
    _entrou = false;
    notifyListeners();
  }
}
```

## A recepção

```dart rotas.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import 'sessao.dart';

const _publicas = {'/', '/entrar'};

GoRouter criarRotas(Sessao sessao) => GoRouter(
  refreshListenable: sessao,
  redirect: (context, estado) {
    final aqui = estado.matchedLocation;
    if (!sessao.entrou && !_publicas.contains(aqui)) {
      return Uri(
        path: '/entrar',
        queryParameters: {'depois': '${estado.uri}'},
      ).toString();
    }
    if (sessao.entrou && aqui == '/entrar') {
      final depois = estado.uri.queryParameters['depois'];
      return depois != null && depois.startsWith('/') ? depois : '/';
    }
    return null;
  },
  routes: [
    GoRoute(path: '/', builder: (_, _) => const Tela('Estante')),
    GoRoute(path: '/entrar', builder: (_, _) => const Tela('Entrar')),
    GoRoute(path: '/reservas', builder: (_, _) => const Tela('Reservas')),
  ],
);

class Tela extends StatelessWidget {
  const Tela(this.titulo, {super.key});

  final String titulo;

  @override
  Widget build(BuildContext context) =>
      Scaffold(appBar: AppBar(title: Text(titulo)));
}
```

Leia como a conversa na recepção:

1. Não entrou, e a sala não é pública? Vá para `/entrar`, **levando o destino** em `depois`.
2. Já entrou, e está na tela de entrada? Vá para onde queria ir.
3. Nada disso? `null`: pode passar.

**`refreshListenable`** faz a pergunta de novo sempre que a sessão avisa. Por isso nem a tela de entrada nem o botão de sair **navegam**: eles mudam a sessão, e a recepção faz o resto.

```text
Abriu                Estante   /
go('/reservas')      Entrar    /entrar?depois=/reservas
sessao.entrar()      Reservas  /reservas
sessao.sair()        Entrar    /entrar?depois=/reservas
entrar de novo       Reservas  /reservas
```

A pessoa pediu as reservas, passou pela entrada e **chegou às reservas**. Ao sair, foi retirada da tela protegida na hora, sem nenhum código naquela tela.

## O começo, em que ainda não se sabe

Na abertura, o aplicativo está lendo a credencial guardada no aparelho. A sessão ainda não é “entrou” nem “não entrou”: é **“não sei”**. Com um `bool`, a pessoa vê a tela de entrada piscar por meio segundo, já estando conectada.

Use três situações, em um [enum](/conceitos/enums-em-dart): `verificando`, `dentro`, `fora`. Em `verificando`, o `redirect` manda para uma tela de abertura, também com o `depois`. Ou leia a sessão antes do `runApp`, se for rápido.

## Regra para uma tela só

O `redirect` também existe em cada `GoRoute`, para casos como “só quem é bibliotecário”. O geral roda primeiro, e o da rota, depois.

Dois cuidados:

- **O laço**: `/entrar` manda para `/`, que manda para `/entrar`. O go_router desiste depois de cinco desvios e mostra erro. A tela de entrada precisa estar entre as **públicas**.
- **`depois` vem de fora**: ele está no endereço, e alguém pode escrever `depois=https://golpe.exemplo`. Por isso o exemplo só aceita caminho que começa com `/`. Na web, recuse também os que começam com `//`.

> [!sim] Tudo fechado, com exceções listadas
>
> A lista é de telas **públicas**, e não de protegidas. Se alguém esquecer de anotar uma tela nova, ela nasce trancada, que é o lado seguro do engano.

> [!nao] Conferir o login no build de cada tela
>
> É um porteiro por sala. Uma hora falta um. E navegar de dentro do `build` dá erro.

> [!atencao] Isto não protege os dados
>
> Alguém com um aparelho modificado pula o `redirect`. Ele existe para o **conforto** de quem usa. Quem protege as reservas é o servidor, que confere a credencial em cada pedido. Se ele responder 401 (credencial vencida), chame `sessao.sair()`, e a recepção cuida do resto. Veja [login e renovação de token](/conceitos/login-e-renovacao-de-token-no-flutter).
