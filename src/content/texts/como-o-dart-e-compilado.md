> [!definicao]
>
> **Compilar** é traduzir o seu texto para a língua do processador. O Dart tem dois jeitos. **JIT** (*just in time*, “na hora”) traduz **enquanto roda**. **AOT** (*ahead of time*, “antes da hora”) traduz **tudo antes** e entrega o programa pronto.

> [!analogia] Tradutor ao vivo e livro traduzido
>
> Numa palestra, a tradutora vai falando no ouvido de quem escuta. Se o palestrante muda a frase, ela muda junto. É ótimo para improvisar, e ela precisa **estar presente** o tempo todo. Já o livro traduzido ficou pronto meses antes. Abre na hora, cabe na bolsa, e a tradutora ficou em casa. Só que, para mudar uma vírgula, é preciso **imprimir de novo**.

```animacao
tradutora-e-livro-fl
```

## Os dois lado a lado

| | JIT | AOT |
| --- | --- | --- |
| Quando traduz | Durante a execução | Antes de entregar |
| Vantagem | Aceita código novo sem parar | Abre rápido e não engasga para traduzir |
| O que vai junto | A Dart VM inteira, com o tradutor | Um pedaço pequeno, sem tradutor |
| No Flutter | Modo **debug** | Modos **profile** e **release** |

A **Dart VM** (máquina virtual do Dart) é o programa que lê, traduz e executa o seu código no JIT.

O JIT é o que torna possível o [hot reload](/conceitos/hot-reload-e-hot-restart-no-flutter): você salva o arquivo e a tela muda sem recomeçar. O AOT é o que vai para a loja.

## Vendo a diferença

Um programa de uma linha:

```dart bin/ola.dart
void main() => print('Sebinho aberto.');
```

```bash
dart run bin/ola.dart                  # JIT: traduz e roda
dart compile exe bin/ola.dart -o ola   # AOT: gera um programa
./ola
```

Medimos os dois em um computador com Linux, cinco vezes cada, e ficamos com o valor do meio:

| Programa | `dart run` | Compilado com AOT |
| --- | --- | --- |
| Só escreve uma frase | 327 ms | 5 ms |
| Soma 100 milhões de números | 453 ms | 101 ms |

A abertura é onde o AOT ganha disparado. Descontada ela, a conta pesada leva quase o mesmo tempo nos dois: depois de traduzido, o JIT também é rápido. Os seus números serão outros. A proporção é o que interessa.

## O mesmo arquivo, vários destinos

```bash
dart compile exe bin/ola.dart    # programa completo
dart compile js bin/ola.dart     # para o navegador
dart compile wasm bin/ola.dart   # WebAssembly
```

| Saída | Tamanho do nosso exemplo | O que tem dentro |
| --- | --- | --- |
| `exe` | 6,6 MB | O seu código, mais o ajudante que limpa a memória e confere tipos |
| `js` | 12 KB | JavaScript; o navegador já traz o resto |
| `wasm` | 1,9 KB, mais 5,4 KB de apoio em JavaScript | Instruções compactas para o navegador |

No celular, você não digita nada disso. O `flutter build` chama o compilador por você e monta o pacote de cada sistema.

## O que o AOT joga fora

Ao traduzir tudo antes, o compilador sabe **exatamente** o que o programa usa. O que ninguém chama fica de fora. O nome disso é *tree shaking*: sacudir a árvore para caírem as folhas mortas.

Por isso o Flutter não oferece um jeito de o programa examinar a si mesmo e chamar funções pelo nome. Se qualquer nome pudesse ser chamado, nada poderia ser jogado fora. No lugar disso, usa-se [geração de código](/conceitos/geracao-de-codigo-com-build-runner-no-flutter).

> [!nao] Julgar a velocidade em modo debug
>
> O debug traduz na hora, confere tudo e carrega ferramentas extras. Ele **engasga mais** que a versão da loja. Antes de otimizar, rode `flutter run --profile` em um celular.

> [!sim] Teste a versão final antes de publicar
>
> Alguns defeitos só aparecem no release: um [assert](/conceitos/assert-em-dart) que some, um tempo que muda, um arquivo esquecido.

> [!atencao] O emulador não roda release
>
> Emulador e simulador só aceitam o modo debug. Para sentir a velocidade verdadeira, é preciso um aparelho na mão. É o assunto de [emulador, simulador e celular de verdade](/conceitos/emulador-simulador-e-celular-de-verdade-no-flutter).
