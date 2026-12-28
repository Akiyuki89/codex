> [!definicao]
>
> Uma **chave de API** é uma senha que identifica quem está chamando um serviço. No aplicativo, ela sai do seu controle: cada pessoa que instala leva uma **cópia**. A regra é curta. Se a chave causa prejuízo na mão de um estranho, ela **não vai** no aplicativo, por mais bem escondida que esteja.

> [!analogia] A chave debaixo do tapete
>
> A família viaja e deixa a chave da casa **debaixo do tapete**. Depois, acha pouco e passa para dentro do vaso. Depois, enrola em papel e põe embaixo do vaso. Quem quer entrar olha **todos** esses lugares em um minuto, porque todo mundo esconde nos mesmos. O que resolve é outra coisa: deixar a chave com o **porteiro**, que só abre para quem ele conhece.

```animacao
chave-no-tapete-fl
```

## Procurar debaixo do tapete

Este programa usa os três esconderijos mais comuns: a chave passada na compilação, a chave quebrada em pedaços e a chave disfarçada em base64, um jeito de escrever dados com letras comuns:

```dart sebinho.dart
import 'dart:convert';

const doMapa = String.fromEnvironment('CHAVE_DO_MAPA');
const doPagamento = 'chave-' 'do-' 'pagamento-77';
const doEmail = 'Y2hhdmUtZG8tZS1tYWlsLTU1';

void main() {
  print('mapa: $doMapa');
  print('pagamento: $doPagamento');
  print('e-mail: ${utf8.decode(base64.decode(doEmail))}');
}
```

Compilamos em um computador Linux, **com ofuscação**, e procuramos com o `strings`. Esse comando do Linux e do macOS lista os textos legíveis de qualquer arquivo:

```bash
dart compile exe sebinho.dart -o sebinho \
  -DCHAVE_DO_MAPA=chave-do-mapa-123 \
  --extra-gen-snapshot-options=--obfuscate

strings sebinho | grep -iE 'chave-|Y2hh'
```

```text
Y2hhdmUtZG8tZS1tYWlsLTU1
pagamento: chave-do-pagamento-77
chave-do-mapa-123
```

As três estavam lá:

- A de **compilação** apareceu inteira. O `--dart-define` do Flutter funciona igual: tira a chave do repositório, e não do aplicativo.
- Os **pedaços** foram colados pelo próprio compilador, que adianta contas com constantes.
- O **base64** aparece como um texto estranho. Desfazer leva um comando.

Um arquivo `.env` nos recursos do aplicativo é ainda mais fácil: ele fica dentro do pacote, que é um arquivo ZIP, e abre com dois cliques.

E mesmo uma cifra perfeita esbarra em outra porta. Para usar a chave, o aplicativo precisa mandá-la pela rede. Quem é dono do aparelho consegue observar o que o aplicativo envia.

## Nem toda chave é segredo

Antes de se assustar, separe os dois tipos:

| | Identificador público | Segredo |
| --- | --- | --- |
| O que faz | Diz **qual** aplicativo está chamando | Dá **poder** a quem a tiver |
| Exemplos | Chave do Firebase, chave de mapas no celular, endereço do servidor | Chave de pagamento, de envio de e-mail, senha do banco, chave de IA |
| Quem protege os dados | Regras no servidor e restrições da chave | O fato de ninguém mais ter |
| Vai no aplicativo? | Sim, **com restrição** | Nunca |

A pergunta que decide: "se eu publicar esta chave em um jornal, o que acontece?". Se a resposta é "alguém gasta o meu dinheiro" ou "alguém lê o que não é dele", é segredo.

**Restringir** é dizer no painel do serviço onde a chave vale. Uma chave de mapas aceita só o pacote do seu aplicativo, com a sua assinatura, e só a API de mapas. Copiada para outro lugar, ela é recusada. As chaves criadas pelo Firebase já nascem limitadas às APIs do Firebase, e quem guarda os dados são as [regras de segurança](/conceitos/firebase-no-flutter).

## Entregar ao porteiro

O Sebinho pede a uma IA um resumo de cada livro. Esta é a versão que não pode ser publicada:

```dart
import 'package:http/http.dart' as http;

Future<String> resumirErrado(String titulo) async {
  final resposta = await http.post(
    Uri.parse('https://ia.exemplo/v1/resumir'),
    headers: {'Authorization': 'Bearer chave-secreta-da-ia'},
    body: titulo,
  );
  return resposta.body;
}
```

Com a chave na mão, um estranho usa a IA **por sua conta** até o limite do cartão. A saída é um **intermediário**: um servidor nosso, que guarda a chave, confere quem pede e faz a chamada.

```dart servidor.dart
import 'dart:convert';
import 'dart:io';

typedef Resumidor = Future<String> Function(String titulo, String chave);

class Porteiro {
  Porteiro({
    required this.chave,
    required this.quemE,
    required this.resumir,
    this.limitePorDia = 20,
  });

  final String chave; // vem do ambiente do servidor
  final String? Function(String? credencial) quemE;
  final Resumidor resumir;
  final int limitePorDia;
  final _usados = <String, int>{};

  Future<void> atender(HttpRequest pedido) async {
    final (codigo, corpo) = await _responder(pedido);
    pedido.response
      ..statusCode = codigo
      ..write(jsonEncode(corpo));
    await pedido.response.close();
  }

  Future<(int, Map<String, String>)> _responder(HttpRequest pedido) async {
    final leitor = quemE(pedido.headers.value('authorization'));
    if (leitor == null) return (401, {'erro': 'Entre na sua conta'});

    final usados = _usados.update(leitor, (n) => n + 1, ifAbsent: () => 1);
    if (usados > limitePorDia) return (429, {'erro': 'Volte amanhã'});

    final titulo = await utf8.decodeStream(pedido);
    if (titulo.isEmpty || titulo.length > 200) {
      return (400, {'erro': 'Título inválido'});
    }
    return (200, {'resumo': await resumir(titulo, chave)});
  }
}
```

Quatro proteções que o aplicativo sozinho não teria: **quem** pede, **quanto** pode pedir, **o que** pode pedir, e a chave fora do alcance. Repare que ele aceita só um título. Um intermediário que repassa qualquer texto para a IA vira uma IA grátis para estranhos.

Subimos esse servidor no próprio computador e fizemos cinco pedidos. O limite foi reduzido para dois:

```text
sem entrar: 401 {"erro":"Entre na sua conta"}
com a chave roubada de outro lugar: 401 {"erro":"Entre na sua conta"}
Ana, pedido 1: 200 {"resumo":"Resumo de Vidas Secas"}
Ana, pedido 2: 200 {"resumo":"Resumo de Vidas Secas"}
Ana, pedido 3: 429 {"erro":"Volte amanhã"}
```

O contador deste exemplo mora na memória e zera quando o servidor reinicia. Em produção, ele fica em um banco. Se não há servidor, uma **função na nuvem** faz esse papel com poucas linhas.

## E o dart-define, serve para quê?

Para configuração que muda entre ambientes e **pode ser lida**: o endereço do servidor, o nome do ambiente, o identificador do Firebase. É o assunto de [Flavors e ambientes](/conceitos/flavors-e-ambientes-no-flutter).

O **token da pessoa** é outro caso. Ele chega depois do login, vale por pouco tempo e só abre os dados dela. Vai para o [armazenamento seguro](/conceitos/dados-sensiveis-no-flutter) do aparelho.

## Se a chave já saiu

**Nesta ordem**

```fluxo
Criar uma chave nova e pôr no servidor
Desligar a antiga, mesmo que quebre versões velhas do aplicativo
Olhar o consumo dos últimos dias no painel do serviço
Tirar do código e do histórico do repositório
Contar ao time como aconteceu
```

Apagar a linha e enviar outra versão **não resolve**: o pacote antigo continua circulando, e o histórico do Git guarda tudo. Só desligar a chave encerra o assunto.

> [!nao] Contar com a loja
>
> O Google Play e a App Store não procuram as suas chaves para avisar. E existem robôs que baixam aplicativos e varrem repositórios públicos atrás delas.

> [!atencao] Uma busca antes de publicar
>
> Rode `strings` no arquivo compilado e procure pelo começo das suas chaves. Muitos serviços usam um começo fixo, o que facilita. Leva um minuto e cabe no [CI](/conceitos/ci-cd-para-flutter).
