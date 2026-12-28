> [!definicao]
>
> **`SafeArea`** (“área segura”) acrescenta uma folga em volta do conteúdo, do tamanho exato que o aparelho pede: o recorte da câmera, a barra com o relógio, os cantos arredondados, o risco dos gestos embaixo. Em um celular sem nada disso, a folga é zero.

> [!analogia] Os pratos longe da beirada
>
> A toalha cobre a mesa **inteira**, e fica bonito que caia pelas bordas. Os **pratos**, não: um palmo para dentro, senão alguém esbarra. Cada mesa tem a sua beirada. A redonda pede mais cuidado nos cantos. O fundo da tela é a toalha. O texto e os botões são os pratos.

```animacao
pratos-longe-da-beirada-fl
```

## O que fica por cima

O aplicativo recebe a tela **de ponta a ponta**. O sistema desenha o relógio, a bateria e a barra de gestos **por cima**. No Android 15 e nos mais novos, isso é o padrão, e no iPhone sempre foi assim.

```dart
import 'package:material_ui/material_ui.dart';

const tela = Scaffold(
  backgroundColor: Colors.teal,
  body: SafeArea(child: Text('Boas-vindas ao Sebinho')),
);
```

A cor vai até a borda, atrás do relógio. O texto começa abaixo dele. Simulamos em teste um celular que reserva 47 no alto e 34 embaixo:

```text Altura em que o texto começou
Solto no body:                   0
Com SafeArea:                    47
SafeArea dentro de SafeArea:     47
Primeiro item de uma ListView:   47
Abaixo de uma AppBar, sem nada:  103
```

- **Duas não somam.** Ao gastar a folga, a `SafeArea` avisa as de dentro que ela já foi usada. Você pode pôr uma em uma peça sem medo de ela ir parar dentro de outra.
- **A `ListView` já faz isso** sozinha, quando você não informa `padding`. O conteúdo rola por trás do relógio e para no lugar certo.
- **A `AppBar`** cresce para cobrir a parte do relógio, e o corpo começa abaixo dela.

Se você der `padding: EdgeInsets.all(16)` à lista, ela passa a usar **só** o seu número e perde a folga do aparelho.

## Onde pôr

| Situação | O que fazer |
| --- | --- |
| Tela com `AppBar` e barra embaixo | Quase nada: as duas cuidam |
| Tela sem `AppBar` | `SafeArea` dentro do `body` |
| Foto que vai até o alto | Foto solta, e `SafeArea` só no texto sobre ela |
| Botão fixo no rodapé | `SafeArea(top: false, child: botao)` |
| Folha que sobe de baixo | `SafeArea` no conteúdo dela, ou `useSafeArea: true` |

`SafeArea` também aceita **`minimum`**: a folga que você quer mesmo em aparelhos sem recorte. O maior dos dois números vence, lado por lado.

Envolver o `Scaffold` **inteiro** é o engano comum. Sobram faixas sem cor no alto e embaixo, como uma toalha curta.

## Três medidas parecidas

O [`MediaQuery`](/conceitos/layoutbuilder-e-mediaquery-no-flutter) guarda os números que a `SafeArea` usa:

| Medida | É |
| --- | --- |
| `viewPadding` | O que o aparelho e o sistema sempre ocupam |
| `viewInsets` | O que está **totalmente coberto** agora, em geral o teclado |
| `padding` | O que sobra do primeiro depois de descontar o segundo |

Com o teclado aberto, ele cobre a barra de gestos. O `padding` de baixo cai para zero, porque não há mais nada ali para evitar. Já o `viewPadding` continua com 34.

## O relógio ilegível

Fundo escuro com o relógio preto por cima: ninguém vê as horas. A `AppBar` acerta a cor dos símbolos sozinha, pela cor dela. Em uma tela sem barra, avise você:

```dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

const tela = AnnotatedRegion<SystemUiOverlayStyle>(
  value: SystemUiOverlayStyle.light,
  child: Scaffold(backgroundColor: Colors.black),
);
```

`light` quer dizer símbolos **claros**, para fundo escuro.

> [!sim] Teste com o aparelho mais recortado
>
> No simulador ou com `tester.view.padding`, use um celular com câmera na tela e vire-o de lado. Deitado, o recorte passa para a **lateral** e pega a primeira letra de cada linha.

> [!nao] Somar 24 no alto na mão
>
> `Padding(padding: EdgeInsets.only(top: 24))` acertava em celulares de anos atrás. Hoje sobra em um e falta em outro.

> [!atencao] Na web também existe
>
> Um celular com recorte pode abrir a sua página. Desde o Flutter 3.50, a `SafeArea` funciona na web quando o `index.html` declara `viewport-fit=cover`. Sem isso, o navegador já encolhe a página por conta própria.
