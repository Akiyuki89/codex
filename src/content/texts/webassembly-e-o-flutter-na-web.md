> [!definicao]
>
> O **WebAssembly**, ou **Wasm**, é um formato de código que os navegadores entendem além do JavaScript. Ele já chega em um formato binário, próximo do que o processador executa, com os tipos resolvidos. O Dart compila para os dois.

> [!analogia] Trem-bala e ônibus
>
> Duas linhas vão para a mesma cidade. O **trem-bala** é mais rápido e não sacode. Mas ele só anda no **trilho certo**: onde não há trilho novo, ele não entra. O **ônibus** vai por qualquer estrada. Quem vende a passagem compra os dois bilhetes, e na estação alguém confere: tem trilho? Vá de trem. Não tem? O ônibus está esperando.

```animacao
trem-e-onibus-fl
```

## O que muda para quem usa

O JavaScript chega como **texto**. O navegador lê, entende, executa devagar e vai acelerando as partes que se repetem. Essa aceleração acontece no meio do uso e disputa tempo com a tela.

O Wasm chega **pronto**. Os tipos já foram decididos na compilação. O navegador o traduz enquanto baixa. O efeito mais visível é a regularidade: menos quadros perdidos por trabalho do próprio navegador.

E o Flutter tem para ele um motor de desenho próprio, o **skwasm**, que é menor. Medimos o mesmo aplicativo de duas telas e um gráfico, com o Flutter 3.50.4 e gzip:

| O que a primeira visita baixa | JavaScript | WebAssembly |
| --- | --- | --- |
| o código | 0,66 MB | 0,67 MB |
| o motor de desenho | 2,10 MB | 1,56 MB |
| soma | 2,76 MB | 2,23 MB |

O código, comprimido, empatou. A diferença veio do **motor**. São números deste aplicativo pequeno. O seu terá outros, e vale medir do mesmo jeito.

## Gerar

```bash
flutter run -d chrome --wasm   # testar
flutter build web --wasm       # publicar
```

O nome engana um pouco: o comando gera **os dois** formatos.

```arvore
build/web/
├─ index.html
├─ flutter_bootstrap.js   # quem confere o trilho
├─ main.dart.wasm         # o trem
├─ main.dart.mjs          # a ponte entre o Wasm e o navegador
└─ main.dart.js           # o ônibus
```

O `flutter_bootstrap.js` testa o navegador e carrega **um** deles. A pessoa não percebe, e você não precisa fazer nada.

## Quem anda de trem

| Navegador | A partir de | No Flutter 3.50 |
| --- | --- | --- |
| Chrome, Edge, Opera, Brave | 137 | usa Wasm sozinho |
| Safari, e todo navegador do iPhone | 26.2 | só se você autorizar |
| Firefox | 147 | só se você autorizar |
| qualquer um mais antigo | | usa o JavaScript |

A autorização fica em um `flutter_bootstrap.js` seu, na pasta `web/`:

```js web/flutter_bootstrap.js
{{flutter_js}}
{{flutter_build_config}}

_flutter.loader.load({
  config: {
    wasmAllowList: { blink: true, webkit: true, gecko: true },
  },
});
```

Os nomes são os dos motores: **blink** é o do Chrome, **webkit** o do Safari e **gecko** o do Firefox. Vêm desligados por prudência. Ligue em um endereço de teste, percorra o aplicativo inteiro no Safari e no Firefox, e só então leve ao público.

Para saber em qual linha você está:

```dart linha.dart
import 'package:material_ui/material_ui.dart';

const emWasm = bool.fromEnvironment('dart.tool.dart2wasm');

class SobreEstaVersao extends StatelessWidget {
  const SobreEstaVersao({super.key});

  @override
  Widget build(BuildContext context) =>
      const Text(emWasm ? 'Rodando em WebAssembly' : 'Rodando em JavaScript');
}
```

## Desenhar em outra fila

O skwasm sabe pintar em um **trabalhador** separado. Trabalhador é uma linha de execução do navegador que corre ao lado da página. O seu código Dart continua onde estava, e a pintura sai do caminho dele.

Isso exige que o servidor mande dois cabeçalhos, porque o navegador só libera memória dividida entre trabalhadores em páginas isoladas das outras:

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: credentialless
```

O Safari não aceita `credentialless`. Para ele o valor é `require-corp`, que é mais rígido: toda figura ou script de outro site precisa declarar que pode ser usado ali. Ligue e confira se as capas dos livros continuam aparecendo.

Sem os cabeçalhos, o aplicativo **funciona**. Ele só pinta na mesma fila do resto.

## O que impede a compilação

Dart e navegador conversam por uma biblioteca. A antiga, `dart:html`, não existe no Wasm. A troca é esta:

| Antigo, não compila em Wasm | No lugar |
| --- | --- |
| `dart:html`, `dart:svg`, `dart:indexed_db` | `package:web` |
| `dart:js`, `dart:js_util`, `package:js` | `dart:js_interop` |

As antigas estão marcadas para sair do Dart, com ou sem Wasm. Vale trocar já.

Um exemplo do novo jeito. O Sebinho avisa a página que o abriga quando uma reserva é feita:

```dart avisar_pagina.dart
import 'dart:js_interop';

import 'package:web/web.dart' as web;

/// A página escuta com addEventListener('sebinho:reserva', ...).
void avisarReserva(int livro) {
  web.window.dispatchEvent(
    web.CustomEvent(
      'sebinho:reserva',
      web.CustomEventInit(detail: {'livro': livro}.jsify()),
    ),
  );
}
```

O `jsify` transforma o mapa do Dart em um objeto do JavaScript. Este arquivo só pode ser importado na web. Como separá-lo do resto está em [Código por plataforma](/conceitos/codigo-por-plataforma-no-flutter).

### Descobrir cedo

Você não precisa ligar o Wasm para saber se está pronto. Todo `flutter build web` faz um **ensaio**. Quando tudo está certo, sai esta linha:

```text
Wasm dry run succeeded. Consider building and testing your application with the `--wasm` flag.
```

Quando não está, ele aponta o pacote e o arquivo, e o build em JavaScript continua. Para tornar a regra obrigatória, também em JavaScript:

```bash
flutter build web --no-deprecated-js-interop
```

No **pub.dev**, o filtro `wasm-ready` mostra os pacotes que já fizeram a troca.

## Diferenças que aparecem rodando

- **Números.** No JavaScript, `int` e `double` são o mesmo tipo por baixo, e um inteiro só é exato até 2⁵³. No Wasm eles são separados, com inteiros de 64 bits, como no celular.
- **Import adiado.** Por enquanto precisa ser pedido, com `--enable-wasm-deferred-loading`. Sem isso, tudo vem junto.
- **Erros.** Na versão final, os nomes das funções são retirados. Gere `--source-maps` e entregue os mapas só ao serviço que [recolhe as falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter), nunca ao público.

**Adotar sem susto**

```fluxo
Rode flutter build web e leia o resultado do ensaio.
Troque os pacotes que ele apontar.
Publique com --wasm em um endereço de teste.
Compare a abertura e a rolagem, no Chrome.
Autorize o Safari e o Firefox, e teste de novo.
Leve ao público, com o JavaScript de reserva.
```

> [!sim] Quando usar
>
> Quase todo aplicativo Flutter na web cujos pacotes já aceitam Wasm. O JavaScript vai junto, então ninguém fica de fora.

> [!nao] Quando não usar
>
> Enquanto um pacote indispensável depender de dart:html, ou enquanto você não puder testar no Safari e no Firefox.

> [!atencao] Resumindo
>
> Com --wasm você compra os dois bilhetes. Quem tem trilho viaja de trem, com um motor menor e menos solavanco; quem não tem chega de ônibus, e chega.
