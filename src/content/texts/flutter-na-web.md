> [!definicao]
>
> O **Flutter na web** é o seu aplicativo transformado em arquivos que um navegador executa. O código Dart vira JavaScript ou WebAssembly. As telas são **pintadas** em um elemento chamado `canvas`, que é um quadro em branco dentro da página.

> [!analogia] A televisão na vitrine
>
> Uma loja põe uma televisão na vitrine. O que passa nela é bonito, se mexe e muda na hora. Quem está na calçada **vê** tudo. Só que ninguém consegue recortar um pedaço da imagem, nem passar o dedo e ler um cartaz: por trás do vidro não há papel, há **pontos de luz**. A loja do lado usa cartazes de papel. São parados, mas dá para copiar o texto, e o carteiro lê sem ligar nada.

```animacao
vitrine-ligada-fl
```

## Quadro ou papel

Uma página comum é feita de **HTML**: título, parágrafo, link, botão. O navegador conhece cada peça. Por isso ele copia, traduz, busca e lê em voz alta.

O Flutter entrega ao navegador um quadro e pinta nele, do mesmo jeito que [pinta no celular](/conceitos/como-o-flutter-desenha-a-tela). O ganho é a tela **idêntica** em todo lugar. O preço é o navegador não saber o que há ali dentro.

| | Página em HTML | Flutter na web |
| --- | --- | --- |
| O que o navegador vê | cada texto e cada botão | um quadro |
| Primeira abertura | rápida, texto chega primeiro | espera o motor de desenho chegar |
| Busca do Google | lê o texto | quase nada para ler |
| Visual | cada navegador ajeita um pouco | igual em todos |
| Código do aplicativo | outro projeto | o mesmo |

A própria documentação do Flutter diz para quem ele serve: aplicativos de uma página só, aplicativos instaláveis pelo navegador (os **PWAs**) e aplicativos de celular que já existem. Para blog, notícia e página de venda, ela recomenda **HTML**, ou o **Jaspr**, um pacote que escreve HTML a partir de Dart.

No Sebinho, a divisão ficou assim: o site que conta a história da biblioteca é HTML. A tela de **reservas da equipe** é Flutter.

## Ligar a web em um projeto

```bash
flutter create . --platforms web   # cria a pasta web/, se ela não existir
flutter run -d chrome              # abre no Chrome, com hot reload
flutter build web                  # gera build/web, pronto para publicar
```

```arvore
web/
├─ index.html      # a página que abre tudo
├─ manifest.json   # nome e ícone, para instalar pelo navegador
├─ favicon.png     # o ícone da aba
└─ icons/          # os ícones maiores
```

O `index.html` é seu. Troque nele o `<title>` e a descrição: o projeto nasce com *A new Flutter project*.

## Quanto pesa a primeira visita

O celular baixa o aplicativo uma vez, na loja. O navegador baixa **na hora**, com a pessoa olhando. Este é o peso de um Sebinho pequeno, de duas telas e um gráfico, medido no nosso computador com o Flutter 3.50.4 e comprimido com gzip:

| Arquivo | O que é | No disco | Comprimido |
| --- | --- | --- | --- |
| `main.dart.js` | o seu código e o do Flutter | 2,23 MB | 0,66 MB |
| `canvaskit.wasm` | o motor de desenho, versão do Chrome | 5,46 MB | 2,08 MB |

São uns 2,7 MB até a primeira tela, fora fontes e figuras. O segundo arquivo vem de um servidor do Google e fica guardado no navegador. A segunda visita é bem mais rápida.

Três atitudes ajudam:

1. **Deixar partes para depois**, com [import adiado](/conceitos/codigo-carregado-depois-no-flutter).
2. **Usar o WebAssembly**, que tem um motor de desenho menor. Veja [o artigo dele](/conceitos/webassembly-e-o-flutter-na-web).
3. **Mostrar algo enquanto carrega**. Sem isso, a pessoa vê uma página branca.

### Um aviso durante a espera

Ponha no `index.html` um pedaço de HTML comum, que aparece na hora:

```html web/index.html, dentro do body
<p id="abrindo">Arrumando as estantes do Sebinho…</p>
<script src="flutter_bootstrap.js" async></script>
```

E crie um `flutter_bootstrap.js` seu, que tira o aviso quando o aplicativo assume:

```js web/flutter_bootstrap.js
{{flutter_js}}
{{flutter_build_config}}

_flutter.loader.load({
  onEntrypointLoaded: async (motor) => {
    const aplicativo = await motor.initializeEngine();
    await aplicativo.runApp();
    document.querySelector('#abrindo')?.remove();
  },
});
```

As duas primeiras linhas são marcas. O `flutter build web` as troca pelo código de verdade.

## O que muda no código

| No celular | No navegador |
| --- | --- |
| `dart:io`: arquivos e processos | não existe. Use pacotes que aceitam web, como [`http`](/conceitos/http-e-dio-no-flutter) |
| `Platform.isAndroid` | dá erro. Pergunte antes com `kIsWeb` |
| [isolates](/conceitos/trabalho-pesado-em-isolates-no-flutter) | não existem. O `compute` roda ali mesmo e pode travar a tela |
| ler qualquer servidor | o servidor precisa **autorizar** o seu site (CORS) |
| o aplicativo continua na memória | F5 recomeça do zero |
| texto não se seleciona | as pessoas **esperam** selecionar e copiar |

### Imagem que não aparece

No celular a capa do livro aparece. No navegador, não. É o **CORS**: um site só lê dados de outro se o outro deixar, com um cabeçalho na resposta. O Flutter precisa ler os bytes da figura para pintá-la, e aí a regra vale.

O certo é pedir a autorização no servidor das capas. Quando ele não é seu, existe um desvio: mostrar a figura em um elemento `<img>` do próprio navegador, que não precisa ler os bytes.

```dart capa.dart
import 'package:material_ui/material_ui.dart';

class CapaDoLivro extends StatelessWidget {
  const CapaDoLivro({super.key, required this.endereco, required this.titulo});

  final String endereco;
  final String titulo;

  @override
  Widget build(BuildContext context) => Image.network(
    endereco,
    // Só tem efeito na web. Tenta ler os bytes; se não der, usa <img>.
    webHtmlElementStrategy: WebHtmlElementStrategy.fallback,
    semanticLabel: 'Capa de $titulo',
    errorBuilder: (_, _, _) => const Icon(Icons.menu_book, size: 48),
  );
}
```

O valor de fábrica é `never`: só pelos bytes. Por isso o parâmetro precisa ser escrito.

### Texto que se copia

Um `SelectionArea` em volta da tela devolve o que o navegador daria de graça:

```dart main.dart
import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:material_ui/material_ui.dart';

void main() {
  runApp(const Sebinho());
  if (kIsWeb) SemanticsBinding.instance.ensureSemantics();
}

class Sebinho extends StatelessWidget {
  const Sebinho({super.key});

  @override
  Widget build(BuildContext context) => const MaterialApp(
    title: 'Sebinho, reservas', // vira o título da aba
    home: SelectionArea(
      child: Scaffold(body: Center(child: Text('Reservas de hoje'))),
    ),
  );
}
```

A linha do `ensureSemantics` cuida dos **leitores de tela**. Na web, a árvore que eles leem vem desligada, para poupar trabalho. Quem precisa dela tem de achar um botão invisível. Ligando no código, ela já nasce pronta. O assunto está em [Semantics](/conceitos/semantics-e-leitores-de-tela-no-flutter).

## Um pedaço do Flutter em um site pronto

O Flutter não precisa ocupar a página inteira. Ele aceita viver dentro de um elemento do seu site, com a opção `hostElement`, ou em um `iframe`. Assim o texto fica em HTML, e só a calculadora, o mapa ou o quadro interativo é Flutter.

## Compensa?

**Por onde começar**

```fluxo
As pessoas vão chegar pela busca, para ler?
Se sim, faça em HTML. Pare aqui.
Vão entrar com login e trabalhar na tela por minutos?
Se sim, o Flutter na web serve bem.
Já existe o aplicativo de celular?
Melhor ainda: a maior parte do código vem junto.
```

- [ ] Troquei título, descrição e ícones do `web/`
- [ ] Há um aviso enquanto carrega
- [ ] Testei no Chrome, no Safari e no Firefox, também no celular
- [ ] Apertei F5 no meio de um formulário e vi o que se perde
- [ ] As figuras de outros sites aparecem

> [!sim] Quando usar
>
> Ferramentas de equipe, painéis, editores e versões de um aplicativo de celular que já existe, atrás de um login.

> [!nao] Quando não usar
>
> Blog, notícia, loja que vive de busca e qualquer página que precise abrir em um instante para quem nunca a visitou.

> [!atencao] Resumindo
>
> Na web, o Flutter é uma televisão dentro da vitrine: mostra a mesma tela em todo lugar, demora a ligar e não é lido por quem passa. É ótimo para aplicativo e ruim para cartaz.
