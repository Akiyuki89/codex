> [!definicao]
>
> Um **shader** (de fragmento) é um programa muito pequeno que roda na **placa gráfica** e responde a uma pergunta só: **que cor tem este ponto?** Ele é executado para todos os pontos, quase ao mesmo tempo. No Flutter, escreve-se em **GLSL**, uma linguagem parecida com C, e o Dart manda os valores que mudam.

> [!analogia] O mosaico da torcida
>
> Antes do jogo, cada torcedor encontra uma placa na cadeira e uma regra: “olhe o número do seu lugar. Fila par, levante a azul. Ímpar, a branca”. Ninguém vê o desenho inteiro. Ninguém pergunta ao vizinho. Cada um cuida **do próprio lugar**, todos ao mesmo tempo, e quem está do outro lado do estádio vê o escudo. O shader é a regra, e cada ponto da tela é um torcedor.

```animacao
mosaico-da-torcida-fl
```

## Por que não com CustomPainter

O [`CustomPainter`](/conceitos/custompainter-no-flutter) dá ordens de **formas**: círculo, linha, arco. Uma textura de papel não tem formas. Teria de ser um retângulo por ponto: em uma área de 1.080 por 1.920, são mais de **dois milhões** de ordens por quadro. No shader, é uma regra só, e a placa gráfica a aplica a todos.

## O primeiro: papel envelhecido

O fundo da tela de leitura do Sebinho imita papel: granulado, e mais escuro nas beiradas.

```c shaders/papel.frag
#version 460 core
#include <flutter/runtime_effect.glsl>

uniform vec2 uTamanho;
uniform vec4 uCor;
uniform float uGrao;

out vec4 cor;

// Um número entre 0 e 1 que parece sorteado, sempre igual para o mesmo ponto.
float sorteio(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 ponto = FlutterFragCoord().xy;
  vec2 uv = ponto / uTamanho;

  float longeDoCentro = distance(uv, vec2(0.5));
  float beirada = 1.0 - smoothstep(0.4, 0.75, longeDoCentro) * 0.6;
  float grao = 1.0 - uGrao * sorteio(floor(ponto));

  cor = vec4(uCor.rgb * beirada * grao, 1.0);
}
```

- **`uniform`** é o que vem de fora, igual para todos os pontos.
- **`out vec4 cor`** é a resposta: vermelho, verde, azul e opacidade, de 0 a 1.
- **`FlutterFragCoord()`** diz em que ponto estamos. Use esta, e não `gl_FragCoord`, que muda de sentido conforme o motor gráfico.
- **`uv`** é o mesmo ponto em fração: 0 em uma ponta e 1 na outra. Assim o efeito serve em qualquer tamanho.
- **`vec2`** e **`vec4`** são grupos de dois e quatro números. As contas valem para o grupo todo de uma vez.
- **`smoothstep(a, b, x)`** vai de 0 a 1 suavemente enquanto `x` anda de `a` até `b`.

Não há `if`, nem lista, nem memória do ponto vizinho. Cada um decide sozinho.

Declare o arquivo:

```yaml pubspec.yaml
flutter:
  shaders:
    - shaders/papel.frag
```

O Flutter o compila junto com o aplicativo. Erro de digitação no GLSL aparece na **compilação**, e não no celular da pessoa.

## Do lado do Dart

```dart fundo_de_papel.dart
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

class FundoDePapel extends CustomPainter {
  FundoDePapel(ui.FragmentProgram programa, {required this.cor, this.grao = 0.08})
    : _shader = programa.fragmentShader();

  final Color cor;
  final double grao;
  final ui.FragmentShader _shader;

  @override
  void paint(Canvas canvas, Size size) {
    _shader.getUniformVec2('uTamanho').set(size.width, size.height);
    _shader.getUniformVec4('uCor').set(cor.r, cor.g, cor.b, cor.a);
    _shader.getUniformFloat('uGrao').set(grao);
    canvas.drawRect(Offset.zero & size, Paint()..shader = _shader);
  }

  @override
  bool shouldRepaint(FundoDePapel antigo) =>
      antigo.cor != cor || antigo.grao != grao;
}

class TelaDePapel extends StatefulWidget {
  const TelaDePapel({super.key, required this.child});

  final Widget child;

  @override
  State<TelaDePapel> createState() => _TelaDePapelState();
}

class _TelaDePapelState extends State<TelaDePapel> {
  static const _creme = Color(0xFFF6ECD2);
  ui.FragmentProgram? _programa;

  @override
  void initState() {
    super.initState();
    _carregar();
  }

  Future<void> _carregar() async {
    try {
      final p = await ui.FragmentProgram.fromAsset('shaders/papel.frag');
      if (mounted) setState(() => _programa = p);
    } on Exception {
      // Sem o shader, fica a cor lisa. A leitura continua.
    }
  }

  @override
  Widget build(BuildContext context) {
    final programa = _programa;
    if (programa == null) {
      return ColoredBox(color: _creme, child: widget.child);
    }
    return RepaintBoundary(
      child: CustomPaint(
        painter: FundoDePapel(programa, cor: _creme),
        child: widget.child,
      ),
    );
  }
}
```

O **`FragmentProgram`** é o programa carregado, e o **`FragmentShader`** é uma cópia dele com valores. Os nomes entre aspas são os dos `uniform`. Tutoriais mais antigos usam `setFloat(0, ...)`, `setFloat(1, ...)`, contando posições: funciona, e quebra em silêncio quando alguém troca a ordem no GLSL.

Pintamos o papel em um teste e trocamos o brilho por letras, do mais claro (espaço) ao mais escuro (`#`). O grão foi reduzido para a beirada aparecer:

```text
**++=--:::....            ....::---=++**
==-::...                        ...::-==
-:..                                .::-
:..                                  ..:
.                                      .
.                                      .
..                                     .
:..                                  ..:
-::..                              ..::-
+=--::...                       ..::--=+
**++==--:::.....        .....:::--==++**
```

## O segundo: dissolver a capa

Quando um livro sai do acervo, a capa se **desfaz em grãos**. O shader agora lê uma **imagem** e recebe um andamento:

```c shaders/dissolver.frag
#version 460 core
#include <flutter/runtime_effect.glsl>

uniform vec2 uTamanho;
uniform float uPassou; // de 0 (inteira) a 1 (sumiu)
uniform sampler2D uCapa;

out vec4 cor;

float sorteio(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 ponto = FlutterFragCoord().xy;
  float vez = sorteio(floor(ponto / 4.0));
  float fica = step(uPassou, vez);
  cor = texture(uCapa, ponto / uTamanho) * fica;
}
```

Cada bloquinho de 4 por 4 pontos sorteia a sua **vez**. Quando o andamento passa dela, o bloco some. **`step(a, b)`** responde 0 se `b` for menor que `a`, e 1 se não for. É o jeito de decidir sem `if`.

```dart capa_que_some.dart
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

class CapaQueSome extends CustomPainter {
  CapaQueSome({
    required ui.FragmentProgram programa,
    required this.capa,
    required this.passou,
  }) : _shader = programa.fragmentShader(),
       super(repaint: passou);

  final ui.Image capa;
  final Animation<double> passou;
  final ui.FragmentShader _shader;

  @override
  void paint(Canvas canvas, Size size) {
    _shader.getUniformVec2('uTamanho').set(size.width, size.height);
    _shader.getUniformFloat('uPassou').set(passou.value);
    _shader.getImageSampler('uCapa').set(capa);
    canvas.drawRect(Offset.zero & size, Paint()..shader = _shader);
  }

  @override
  bool shouldRepaint(CapaQueSome antiga) => antiga.capa != capa;
}
```

O `passou` é um [`AnimationController`](/conceitos/animationcontroller-no-flutter), ligado ao `repaint`: a cada quadro muda **um número**, e a placa gráfica faz o resto. Usamos uma capa lisa e contamos quanto dela restou:

```text
 # ########## ##### #       ###    ##  ### # #              #    ## #   
# #### ##### #### ####   #   ## ##  #  ##   #     #   ##  #          #  
# ### ## ###  ## #####   # ### #   ##  ## ## ##                  # ## # 
 ####### ## #   ######    ##    #  # #   ###       #              # #   
# #### #  #  # #  ####   # ##   #  #    #  # ##   # ##   #              
##  #### # # ## #####    ##   # # # # #  # # #    #    #                
andamento 0.2: resta 77%
andamento 0.5: resta 48%
andamento 0.8: resta 18%
```

## Em cima de qualquer widget

Os dois exemplos pintam uma área. Para passar um widget inteiro pelo shader, há o **`ImageFilter.shader`**, usado com `ImageFiltered` ou `BackdropFilter`. O primeiro `sampler2D` recebe a imagem do widget, e o primeiro `vec2`, o tamanho, ambos postos pelo próprio Flutter.

Ele tem uma condição: só funciona com o **Impeller**, o motor gráfico atual do Flutter no iPhone e no Android. Onde ainda roda o motor antigo, como na web, a chamada lança um erro. Proteja:

```dart
import 'dart:ui';

import 'package:flutter/widgets.dart';

Widget comEfeito(FragmentShader shader, Widget filho) {
  if (!ImageFilter.isShaderFilterSupported) return filho;
  return ImageFiltered(imageFilter: ImageFilter.shader(shader), child: filho);
}
```

## O que o GLSL do Flutter não aceita

- Só shader de **fragmento**. O de vértice, que move pontos de malha, não existe aqui.
- `sampler2D` é o único tipo de imagem, e números inteiros sem sinal e booleanos não entram como `uniform`.
- A cor de saída vem com a opacidade **já multiplicada**. Para meio transparente, devolva `vec4(rgb * a, a)`. Sem isso, as bordas ganham um halo claro.

## Peso

O programa roda uma vez **por ponto, por quadro**. Uma conta a mais é multiplicada por milhões. Cuide de três coisas:

- **Área.** Metade da altura é metade do trabalho.
- **Parado, se puder.** O papel não se mexe: por isso ele está dentro de um `RepaintBoundary` e não é refeito quando o texto muda.
- **Carregue antes.** Chame `fromAsset` na abertura do aplicativo, e não no toque que dispara o efeito.

Em Flutter, isso se confere em um aparelho de verdade, no modo de perfil. O computador de desenvolvimento tem uma placa muito mais forte e esconde o problema.

> [!sim] Comece por um degradê
>
> Faça a tela inteira ficar `vec4(uv, 0.0, 1.0)`. Se o canto de cima à esquerda sair preto e o de baixo à direita, amarelo, o caminho todo está ligado. Só então escreva o efeito.

> [!nao] Usar shader para o que já existe
>
> Degradê, desfoque, sombra e canto redondo têm widgets prontos, já afinados. O shader é para o que nenhum deles faz.

> [!atencao] O sorteio não é sorteio
>
> Aquela conta com `sin` e números estranhos é uma receita antiga para embaralhar. Em alguns celulares ela perde precisão com valores grandes, e o grão vira listras. Por isso o ponto passa pelo `floor`, e a coordenada não é multiplicada pelo tempo.
