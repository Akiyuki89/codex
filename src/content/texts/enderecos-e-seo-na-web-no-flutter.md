> [!definicao]
>
> Na web, cada tela deveria ter um **endereço**: é ele que se copia, se guarda nos favoritos e se manda para um amigo. **SEO** é o trabalho de fazer uma página ser encontrada por um buscador. Os dois dependem da mesma pergunta: o que o servidor entrega quando alguém pede aquele endereço?

> [!analogia] A loja sem número
>
> Uma loja linda abriu no meio da rua, mas **sem número na porta**. Quem já conhece entra. Quem recebe a dica de um amigo ouve "é por ali, entra e pergunta". O carteiro devolve as cartas. O guia do bairro não a lista, porque não tem o que escrever. Um dia o dono põe o número **e avisa os Correios**. Se só tivesse pregado a plaquinha, a carta continuaria voltando.

```animacao
loja-sem-numero-fl
```

## Com # ou sem

| Jeito | Endereço | O servidor vê |
| --- | --- | --- |
| **hash**, o de fábrica | `sebinho.example/#/livros/42` | só `/` |
| **path** | `sebinho.example/livros/42` | `/livros/42` |

O que vem depois do `#` **nunca é enviado** ao servidor. É um recado do navegador para a própria página. Por isso o jeito de fábrica funciona em qualquer hospedagem, sem configurar nada. E por isso também ele não serve para o Google, que trata tudo como um endereço só.

Para tirar o `#`, acrescente o pacote que já vem no Flutter:

```yaml pubspec.yaml
dependencies:
  flutter:
    sdk: flutter
  flutter_web_plugins:
    sdk: flutter
```

E chame a função **antes** do `runApp`:

```dart main.dart
import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  usePathUrlStrategy(); // no celular, não faz nada
  runApp(MaterialApp.router(routerConfig: rotas));
}

final rotas = GoRouter(
  routes: [
    GoRoute(path: '/', builder: (_, _) => const Tela('Acervo')),
    GoRoute(
      path: '/livros/:id',
      builder: (_, estado) => Tela('Livro ${estado.pathParameters['id']}'),
    ),
  ],
  errorBuilder: (_, _) => const Tela('Esta página não existe'),
);

class Tela extends StatelessWidget {
  const Tela(this.titulo, {super.key});

  final String titulo;

  @override
  Widget build(BuildContext context) => Title(
    title: '$titulo | Sebinho', // o nome na aba
    color: Theme.of(context).colorScheme.primary,
    child: Scaffold(appBar: AppBar(title: Text(titulo))),
  );
}
```

As rotas são as mesmas do [go_router](/conceitos/go-router-no-flutter) no celular. O `Title` muda o nome da aba a cada tela, e é ele que aparece no histórico e nos favoritos.

## O 404 que só aparece no F5

Depois de tirar o `#`, tudo parece bem. A pessoa entra, toca em um livro, e o endereço muda para `/livros/42`. Aí ela aperta F5 e recebe **404**.

Ao **navegar**, ninguém falou com o servidor: o Flutter trocou o texto da barra. Ao **recarregar**, o navegador pede `/livros/42`, e o servidor procura um arquivo com esse nome. Não existe.

A saída é uma regra no servidor: **o que não for arquivo recebe o `index.html`**. O Flutter abre, lê o endereço e vai à tela certa. Este programa mostra os dois servidores, antes e depois:

```dart
import 'dart:io';

import 'package:http/http.dart' as http;

/// Um servidor de arquivos. Com [reserva], o que falta vira index.html.
Future<HttpServer> servir(Map<String, String> arquivos, {String? reserva}) async {
  final s = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
  s.listen((pedido) {
    final caminho = pedido.uri.path == '/' ? '/index.html' : pedido.uri.path;
    // Um arquivo tem extensão. /livros/42 não tem.
    final pareceArquivo = caminho.split('/').last.contains('.');
    final texto = arquivos[caminho] ?? (pareceArquivo ? null : reserva);
    pedido.response
      ..statusCode = texto == null ? 404 : 200
      ..write(texto ?? 'não achei')
      ..close();
  });
  return s;
}

Future<void> main() async {
  const site = {'/index.html': '<o aplicativo>', '/main.dart.js': 'codigo'};
  for (final (nome, reserva) in [
    ('sem a regra', null),
    ('com a regra', site['/index.html']),
  ]) {
    final s = await servir(site, reserva: reserva);
    print(nome);
    for (final caminho in ['/', '/livros/42', '/main.dart.js', '/capa.png']) {
      final r = await http.get(Uri.http('127.0.0.1:${s.port}', caminho));
      print('  ${caminho.padRight(14)} ${r.statusCode}  ${r.body}');
    }
    await s.close();
  }
}
```

```text
sem a regra
  /              200  <o aplicativo>
  /livros/42     404  não achei
  /main.dart.js  200  codigo
  /capa.png      404  não achei
com a regra
  /              200  <o aplicativo>
  /livros/42     200  <o aplicativo>
  /main.dart.js  200  codigo
  /capa.png      404  não achei
```

Repare na última linha: uma **figura** que falta continua sendo 404. Se ela recebesse o `index.html`, o navegador tentaria abrir uma página como se fosse foto, e o erro ficaria bem mais difícil de entender.

Cada hospedagem escreve a regra do seu jeito. No Firebase Hosting:

```json firebase.json
{
  "hosting": {
    "public": "build/web",
    "rewrites": [
      {
        "source": "!(/assets/**|/canvaskit/**|/icons/**|/main.dart.*)",
        "destination": "/index.html"
      }
    ]
  }
}
```

No Nginx, são duas regras, uma para as telas e outra para as pastas de arquivos:

```text nginx.conf
location / {
  try_files $uri $uri/ /index.html;
}
location ~ ^/(assets|canvaskit|icons)/ {
  try_files $uri =404;
}
```

Em outros serviços, procure por "aplicativo de página única", ou *single-page app*.

Durante o desenvolvimento, o `flutter run -d chrome` já faz isso sozinho. É o motivo de o defeito só aparecer depois de publicar.

### Fora da raiz

Se o aplicativo mora em uma subpasta, como `biblioteca.example/reservas/`, diga na compilação:

```bash
flutter build web --base-href /reservas/
```

As barras do começo e do fim são obrigatórias. Sem isso, a página procura os arquivos na raiz do site e fica branca.

## O endereço guarda a tela

F5 apaga a memória. O que estiver no endereço **sobrevive**, e ainda pode ser mandado a alguém. Filtro, busca, aba e página são bons candidatos:

```dart filtro.dart
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

class Filtro {
  const Filtro({this.busca = '', this.pagina = 1});

  /// Lê com desconfiança: qualquer pessoa pode escrever no endereço.
  factory Filtro.doEndereco(Uri uri) => Filtro(
    busca: uri.queryParameters['q'] ?? '',
    pagina: (int.tryParse(uri.queryParameters['pagina'] ?? '') ?? 1)
        .clamp(1, 1000),
  );

  final String busca;
  final int pagina;

  String get endereco => Uri(
    path: '/livros',
    queryParameters: {
      if (busca.isNotEmpty) 'q': busca,
      if (pagina > 1) 'pagina': '$pagina',
    },
  ).toString();
}

class CampoDeBusca extends StatelessWidget {
  const CampoDeBusca({super.key, required this.filtro});

  final Filtro filtro;

  @override
  Widget build(BuildContext context) => TextFormField(
    initialValue: filtro.busca,
    decoration: const InputDecoration(labelText: 'Buscar no acervo'),
    // go troca o endereço; a rota lê o Filtro e monta a lista.
    onFieldSubmitted: (texto) => context.go(Filtro(busca: texto).endereco),
  );
}
```

O que **não** vai no endereço: senha, documento, qualquer dado de uma pessoa. Ele fica no histórico, nos registros do servidor e na mensagem de quem copiou.

## Ser encontrado

A documentação do Flutter é direta: a saída dele não combina com o que os buscadores precisam para indexar. O Google até executa JavaScript antes de guardar uma página. Mas o que ele encontra é um quadro pintado, com pouco ou nenhum texto. Outros robôs nem executam.

Tirar o `#` é necessário, e **não resolve sozinho**. A saída é dividir:

| Parte | Feita com | Por quê |
| --- | --- | --- |
| página inicial, preços, ajuda, artigos | HTML, ou Jaspr | precisa ser lida e achada |
| reservas, painel, conta | Flutter | é trabalho, atrás de um login |

Um endereço só abriga os dois. O site fica em `sebinho.example`, e o aplicativo em `app.sebinho.example` ou em `/reservas/`.

### A prévia no aplicativo de mensagens

Quando alguém cola um link em uma conversa, um robô visita o endereço e procura **etiquetas** no HTML: título, descrição e figura. Ele não espera o Flutter abrir. As etiquetas precisam estar no `index.html`:

```html web/index.html, dentro do head
<title>Sebinho, a biblioteca do bairro</title>
<meta name="description" content="Reserve livros usados e retire na porta.">
<meta property="og:title" content="Sebinho, a biblioteca do bairro">
<meta property="og:image" content="https://sebinho.example/previa.png">
```

Com a regra do `index.html`, **todo** endereço entrega as mesmas etiquetas. O link do livro 42 mostra a prévia geral. Para uma prévia por livro, o servidor tem de montar o HTML daquele endereço. É mais um motivo para a página pública do livro ser HTML.

- [ ] `usePathUrlStrategy` está antes do `runApp`
- [ ] Recarreguei uma tela de dentro, no site publicado
- [ ] Um arquivo que falta dá 404, e não a página inicial
- [ ] O botão voltar do navegador volta uma tela
- [ ] O filtro sobrevive ao F5
- [ ] Título, descrição e figura estão no `index.html`

> [!sim] Quando usar
>
> Endereços sem # em todo aplicativo publicado cujo servidor você possa configurar. Estado no endereço sempre que alguém puder querer mandar aquela tela a outra pessoa.

> [!nao] Quando não usar
>
> Se a hospedagem não aceita a regra do index.html, fique com o #: ele é feio, mas não quebra. E não tente fazer SEO dentro do quadro do Flutter.

> [!atencao] Resumindo
>
> Pregar o número na porta é tirar o #. Avisar os Correios é a regra que devolve o index.html. E, para sair no guia do bairro, o texto precisa estar em papel.
