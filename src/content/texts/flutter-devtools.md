> [!definicao]
>
> O **DevTools** é um conjunto de ferramentas que se liga ao aplicativo **enquanto ele roda** e mostra o que acontece por dentro: a árvore de widgets, o tempo de cada quadro, a memória, os pedidos de rede. Ele vem junto com o Flutter. Não há nada para instalar.

> [!analogia] A maleta do detetive
>
> O detetive não leva só uma lupa. Na **maleta** há pó para digitais, luz que revela manchas, trena, saquinhos e uma câmera. Ele não usa tudo em todo caso. Primeiro pergunta: “alguém entrou pela janela?”. A pergunta escolhe o instrumento. Quem abre a maleta e passa pó na casa inteira, sem pergunta nenhuma, termina o dia **sujo** e sem suspeito.

```animacao
maleta-do-detetive-fl
```

## Abrir

| De onde | Como |
| --- | --- |
| VS Code | Paleta de comandos, **Dart: Open DevTools** |
| Android Studio | Botão do DevTools na janela do Flutter |
| Terminal, com `flutter run` | Tecle **`v`**, ou abra o endereço que ele imprime |
| Terminal, sem aplicativo | `dart devtools` |

O endereço traz uma senha que muda a cada execução. Fechou o aplicativo e abriu de novo? Use o endereço novo.

## A pergunta escolhe a aba

| Pergunta | Aba | Modo |
| --- | --- | --- |
| Por que esta peça está torta ou vazando? | **Inspector** | debug |
| Que quadro atrasou, e por quê? | **Performance** | profile |
| Que função gastou o processador? | **CPU Profiler** | profile |
| A memória só sobe. Quem ficou para trás? | **Memory** | profile |
| O que o servidor respondeu? | **Network** | debug ou profile |
| O que o aplicativo escreveu, e quando? | **Logging** | debug ou profile |
| Onde o programa passa, linha a linha? | **Debugger** | debug |
| O que ocupa espaço no pacote? | **App Size** | arquivo do build |
| O link do site abre o aplicativo? | **Deep Links** | nem precisa rodar |

Três abas têm artigo próprio: a [linha do tempo](/conceitos/linha-do-tempo-e-quadros-perdidos-no-flutter), a [memória](/conceitos/memoria-e-vazamentos-no-flutter) e o [tamanho](/conceitos/tamanho-do-aplicativo-no-flutter).

## O Inspector, em cinco minutos

É a aba do dia a dia. Ela mostra a árvore de widgets da tela atual.

- **Select widget mode**: toque em uma peça no celular, e ela aparece na árvore, com um atalho para a linha do código.
- **Flex explorer**: em uma `Row` ou `Column`, mostra quanto espaço sobra e quem tem `Expanded`. Dá para trocar o alinhamento ali e ver o efeito.
- **Highlight repaints**: cada área pinta uma borda que muda de cor quando é repintada. Uma tela parada com bordas piscando merece [um RepaintBoundary](/conceitos/const-divisao-de-widgets-e-repaintboundary-no-flutter).
- **Highlight oversized images**: vira de cabeça para baixo e inverte as cores das figuras maiores que o necessário. É o detector de [imagens grandes demais](/conceitos/imagens-no-tamanho-certo-no-flutter).
- **Slow animations**: tudo cinco vezes mais devagar, para ver onde a transição falha.

O que se muda ali é só para enxergar. O código continua como estava.

## O CPU Profiler sem susto

Grave, repita a ação lenta, pare. A ferramenta tirou “fotos” da pilha de funções milhares de vezes por segundo. A função que aparece em muitas fotos é a que gasta tempo.

Dois números por função:

- **Total time**: ela **mais** tudo o que ela chamou.
- **Self time**: só o trabalho dela.

Um `build` com total alto e self quase zero é inocente: o peso está em quem ele chamou. Ordene por **self time** na tabela *Bottom Up* e veja quem está no topo.

## Deixar marcas no caminho

O DevTools mostra bem o Flutter e conhece mal o **seu** código. A biblioteca `dart:developer` permite pôr etiquetas nele. Este busca as reservas do Sebinho e deixa três rastros:

```dart reservas.dart
import 'dart:convert';
import 'dart:developer';

List<String> lerReservas(String resposta) {
  // Aparece como um bloco com nome na linha do tempo.
  final linhas = Timeline.timeSync('ler reservas', () {
    return (jsonDecode(resposta) as List).cast<Map<String, dynamic>>();
  }, arguments: {'bytes': '${resposta.length}'});

  // Aparece na aba Logging, com nome e gravidade.
  log('${linhas.length} reservas', name: 'sebinho.reservas');

  // Para o programa aqui, se o DevTools estiver ligado e algo estranho vier.
  debugger(when: linhas.any((l) => l['titulo'] == null));

  return [for (final l in linhas) l['titulo'] as String];
}

void main() {
  print(lerReservas('[{"titulo":"Iracema"},{"titulo":"Mar Morto"}]'));
}
```

```text
[Iracema, Mar Morto]
```

O `log` não aparece no terminal desse exemplo: ele vai para o DevTools e para o console do editor. É melhor que `print` para isso, porque tem nome e se filtra. Sobre o que registrar, veja [registro de logs](/conceitos/registro-de-logs-em-dart).

## Rede

A aba **Network** grava tudo o que passa pelo `HttpClient` do Dart, e por isso enxerga o [`http` e o Dio](/conceitos/http-e-dio-no-flutter): endereço, cabeçalhos, corpo, tempo. O filtro aceita `m:post` para o método e `s:404` para a resposta.

Para ver os pedidos da **abertura**, que acontecem antes de você chegar à aba, comece parado:

```bash
flutter run --start-paused
```

Abra a aba Network e só então mande continuar.

## Abas que vêm dos pacotes

Alguns pacotes trazem a **própria aba**. O `provider` mostra os seus valores, e o `shared_preferences`, o que está guardado. Na primeira vez, o DevTools pergunta se pode ligar cada uma, porque é código de terceiros rodando ali. A resposta fica em `devtools_options.yaml`, na raiz do projeto.

> [!sim] Escreva a pergunta antes de abrir
>
> “Por que a busca trava na terceira letra?” leva à aba Performance e a um conserto. “Vou dar uma olhada” leva a uma hora perdida em gráficos bonitos.

> [!nao] Medir com as opções de rastreio ligadas
>
> *Track widget builds*, *layouts* e *paints* detalham a linha do tempo e **deixam tudo mais lento**. Use para achar o culpado, e desligue para medir.

> [!atencao] Na web, a ferramenta é outra
>
> O DevTools do Flutter funciona com o aplicativo web só em debug, e sem a parte de performance. Para medir uma versão web em profile, use as ferramentas do próprio Chrome, na aba *Performance*. O Flutter escreve ali os nomes das etapas dele.
