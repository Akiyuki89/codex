> [!definicao]
>
> **`Navigator`** é o widget que guarda as telas do aplicativo em uma **pilha** e mostra a do topo. **`push`** põe uma nova por cima. **`pop`** tira a de cima, e a anterior reaparece. Cada tela na pilha é uma **rota** (`Route`).

> [!analogia] As pastas sobre a mesa
>
> Você trabalha com uma pasta aberta. Precisa consultar outra: põe **por cima**. Uma terceira, em cima das duas. Para voltar à primeira, vai tirando de cima para baixo. A de baixo não foi guardada na gaveta: está **aberta na mesma página**, só coberta. E, se a mesa ficar com trinta pastas, é sinal de que ninguém fechou nada.

```animacao
pastas-na-mesa-fl
```

## Ir e voltar

```dart telas.dart
import 'package:material_ui/material_ui.dart';

class Estante extends StatelessWidget {
  const Estante({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Estante')),
      body: ListView.builder(
        itemCount: 50,
        itemBuilder: (context, i) => ListTile(
          title: Text('Livro $i'),
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute<void>(builder: (context) => Detalhe(numero: i)),
          ),
        ),
      ),
    );
  }
}

class Detalhe extends StatelessWidget {
  const Detalhe({super.key, required this.numero});

  final int numero;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Livro $numero')),
      body: TextButton(
        onPressed: () => Navigator.of(context).pop(),
        child: const Text('Fechar'),
      ),
    );
  }
}
```

- **`Navigator.of(context)`** acha a pilha mais próxima, [subindo pela árvore](/conceitos/buildcontext-no-flutter).
- **`MaterialPageRoute`** embrulha a tela em uma rota, com a animação do sistema.
- A seta na `AppBar` aparece sozinha e faz o mesmo `pop`.

```text A pilha, da base ao topo
Rolou a lista:   Estante   (lista em 480)
Tocou em um:     Estante > Livro 12
Fechou:          Estante   (lista em 480)
```

A `Estante` nunca saiu de lá. Por isso a lista voltou no mesmo ponto, sem nenhum código.

## Os outros movimentos

| Chamada | O que faz | Exemplo |
| --- | --- | --- |
| `push` | Põe por cima | Abrir um livro |
| `pop` | Tira a do topo | Fechar |
| `pushReplacement` | Troca a do topo | Abertura para o início |
| `pushAndRemoveUntil` | Põe uma e tira as de baixo, até onde você disser | Depois de entrar ou sair da conta |
| `popUntil` | Tira várias | Do fim de um passo a passo ao começo |
| `maybePop` | Volta, se puder e se ninguém impedir | O botão de voltar do sistema |

Depois de sair da conta, ninguém deve voltar às reservas com a seta:

```dart
import 'package:material_ui/material_ui.dart';

void irParaEntrada(BuildContext context, Widget entrada) {
  Navigator.of(context).pushAndRemoveUntil(
    MaterialPageRoute<void>(builder: (_) => entrada),
    (rota) => false,
  );
}
```

A função no fim responde, para cada rota de baixo, “posso parar aqui?”. **`false`** para todas quer dizer: tire todas.

## Tela por cima de tudo

`MaterialPageRoute(fullscreenDialog: true, ...)` abre como uma tarefa à parte: no lugar da seta vem um **X**. Combina com “novo empréstimo” ou “filtros”.

## Rotas com nome?

O `MaterialApp` aceita um mapa de `routes`, com `Navigator.pushNamed(context, '/livro')`. A própria documentação já **não recomenda** para a maioria dos aplicativos: os nomes não levam dados com segurança, e o comportamento com links é fixo. Quando o aplicativo precisa de endereços, o caminho é o [go_router](/conceitos/go-router-no-flutter).

## Navigator ou go_router?

**Uma pergunta por vez**

```fluxo
O aplicativo vai abrir por links ou rodar na web? go_router
Tem abas, cada uma com a sua pilha? go_router
Tem telas que exigem login? go_router
São cinco telas em sequência, e nada disso? Navigator basta
```

Os dois convivem. O go_router usa o `Navigator` por baixo, e [diálogos e folhas](/conceitos/modais-e-folhas-como-rotas-no-flutter) continuam vindo dele.

> [!sim] Navegue a partir da tela
>
> Um cartão que recebe `aoTocar` serve em qualquer lugar. Um cartão que chama `Navigator` por dentro só serve onde aquela tela existe.

> [!nao] push para “voltar” ao início
>
> Cada `push(Inicio())` empilha mais um início. Depois de dez voltas há vinte telas vivas na memória, e a seta percorre todas. Use `popUntil((r) => r.isFirst)`.

> [!atencao] Coberta não quer dizer parada
>
> A tela de baixo continua viva. Um vídeo segue tocando, e um relógio segue contando. As animações comuns o Flutter pausa. O resto é com você: o `RouteObserver` avisa quando uma tela foi coberta (`didPushNext`) e quando voltou (`didPopNext`).
