> [!definicao]
>
> **Recurso** (*asset*) é um arquivo que vai **dentro** do aplicativo: a figura da tela de boas-vindas, uma fonte, um texto. Ele está no aparelho desde a instalação e abre sem internet. Para entrar, precisa estar listado no **`pubspec.yaml`**.

> [!analogia] A mudança com lista de caixas
>
> A empresa de mudança só carrega **o que está na lista**. A caixa ao lado da porta, bem à vista, fica para trás se ninguém a anotou. E o motorista não adivinha: “sala” na lista é a sala, e não o armário **dentro** do quarto que fica depois da sala. O disco do seu computador é a casa. O aplicativo é o caminhão. O `pubspec.yaml` é a lista.

```animacao
mudanca-com-lista-fl
```

## A lista

```arvore
sebinho/
├── assets/
│   ├── capas/
│   │   ├── iracema.png
│   │   ├── 2.0x/
│   │   │   └── iracema.png
│   │   ├── 3.0x/
│   │   │   └── iracema.png
│   │   └── antigas/
│   │       └── helena.png
│   ├── fontes/
│   │   ├── Literata-Regular.ttf
│   │   └── Literata-Bold.ttf
│   └── textos/
│       └── regras.txt
└── pubspec.yaml
```

```yaml pubspec.yaml
flutter:
  uses-material-design: true
  assets:
    - assets/capas/
    - assets/textos/regras.txt
  fonts:
    - family: Literata
      fonts:
        - asset: assets/fontes/Literata-Regular.ttf
        - asset: assets/fontes/Literata-Bold.ttf
          weight: 700
```

Uma linha terminada em **`/`** inclui os arquivos daquela pasta. Uma sem a barra é um arquivo só.

## Os três usos

```dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

final capa = Image.asset('assets/capas/iracema.png', width: 80);

const titulo = Text('Iracema', style: TextStyle(fontFamily: 'Literata'));

Future<String> lerRegras() => rootBundle.loadString('assets/textos/regras.txt');
```

O caminho é sempre o do `pubspec.yaml`, inteiro, a partir da raiz do projeto.

## “Unable to load asset”

É o erro mais comum deste assunto. No projeto acima, pedimos a capa que está em `antigas/`:

```text
Unable to load asset: "assets/capas/antigas/helena.png".
The asset does not exist or has empty data.
```

O arquivo está no disco, e `assets/capas/` está na lista. Só que declarar uma pasta **não inclui as subpastas**. Falta a linha `- assets/capas/antigas/`.

**Onde procurar**

```fluxo
O caminho está no pubspec, com a barra no fim se for pasta?
Está em uma subpasta não listada?
O recuo está certo? assets fica dentro de flutter, com dois espaços
Maiúsculas iguais? Iracema.png e iracema.png são arquivos diferentes no celular
Você parou e rodou de novo depois de mexer no pubspec?
```

## A mesma figura em três tamanhos

Um celular de tela densa usa três pontos reais para cada pixel lógico. Uma figura de 80 por 120 esticada ali fica borrada. As pastas **`2.0x`** e **`3.0x`** guardam versões maiores, com o **mesmo nome**. Você declara só a principal e pede só a principal. O Flutter escolhe:

```text O arquivo usado em cada densidade de tela, medido em teste
1.0  ->  assets/capas/iracema.png
1.4  ->  assets/capas/2.0x/iracema.png
2.0  ->  assets/capas/2.0x/iracema.png
2.4  ->  assets/capas/2.0x/iracema.png
2.6  ->  assets/capas/3.0x/iracema.png
3.0  ->  assets/capas/3.0x/iracema.png
4.0  ->  assets/capas/3.0x/iracema.png
```

A variante de densidade é a exceção à regra das subpastas: `2.0x` e `3.0x` entram sem precisar de linha própria.

Se for ter uma versão só, guarde a **maior** e diga o tamanho na tela com `width`. Desenho simples, como logotipo, vai melhor em [SVG](/conceitos/svg-e-icones-proprios-no-flutter), que serve para qualquer densidade.

## Fontes

- **`family`** é o nome que você usa no código. Ele não precisa ser o do arquivo.
- **`weight`** liga cada arquivo a uma espessura: 400 é o normal, 700, o negrito.
- Pediu negrito e só declarou o normal? O Flutter engrossa a letra por conta própria, e o resultado é feio. Inclua o arquivo do negrito.
- Fontes têm **licença**. Ser fácil de baixar não quer dizer que pode ir em um aplicativo.
- Valem os formatos `.ttf`, `.otf` e `.ttc`. O `.woff2`, comum em sites, não é aceito em aplicativos de computador: converta para `.ttf`.
- **Fonte variável** traz todas as espessuras em um arquivo só. Desde o Flutter 3.41, o `fontWeight` ajusta o traço dela sozinho.

Para o aplicativo todo, use `ThemeData(fontFamily: 'Literata')`.

O pacote **`google_fonts`** dá acesso a mais de mil famílias gratuitas pelo nome. Por padrão, ele **baixa** a fonte na primeira vez que o aplicativo roda. Sem internet, a tela abre com a letra do sistema. Para a versão final, coloque os arquivos no projeto, e ele os usa em vez de baixar.

## Recurso ou internet?

| Dentro do aplicativo | Na rede |
| --- | --- |
| Logotipo, tela de boas-vindas, fontes | Capas dos livros |
| Muda só quando sai versão nova | Muda a qualquer hora |
| Pesa na instalação | Pesa no uso |

> [!sim] Dê nome aos caminhos
>
> Uma classe `Recursos` com `static const logo = 'assets/logo.png';` troca um erro na tela por um erro no editor. Há geradores que escrevem essa classe a partir da pasta.

> [!nao] Segredo em arquivo de recurso
>
> O aplicativo é um pacote que qualquer um pode abrir. Chave de servidor em `assets/config.json` é chave publicada. Veja [chaves que não podem ir no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-flutter).

> [!atencao] Tudo o que está na pasta entra
>
> Declarar `assets/` e jogar ali o arquivo original de 40 MB do designer aumenta a instalação de todo mundo, mesmo que ninguém o use. O Flutter não confere se o recurso é usado. Guarde os originais em uma pasta fora da lista.
