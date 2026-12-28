> [!definicao]
>
> **FFI**, sigla em inglês para interface com função estrangeira, é o recurso do Dart que chama funções compiladas em **outra linguagem**, sem passar por mensagens. Serve para tudo o que fala o idioma do C: bibliotecas em C, C++, Rust e Go. No Dart, ele mora em `dart:ffi`.

> [!analogia] Acampamento
>
> Em casa, você põe o lixo na porta e alguém leva. No acampamento, não há caminhão: **o que você trouxe, você leva embora**. Se cada grupo deixar um saquinho, no primeiro dia ninguém nota. No fim do verão, não há mais onde armar barraca. O Dart é a casa, com coleta de lixo. O C é o acampamento.

```animacao
acampamento-sem-coleta-fl
```

## O caso do Sebinho

A pessoa digita “Memorias Postumas” e o acervo tem “Memórias Póstumas de Brás Cubas”. A busca precisa achar o título **mais parecido**, contando quantas letras é preciso trocar, pôr ou tirar. Essa conta se chama **distância de edição**, e alguém já a escreveu em C.

```c src/titulos.h
#include <stdint.h>

// Quantas letras trocar, pôr ou tirar para ir de a até b.
// Cada letra é um número (o código dela no Unicode).
int32_t distancia(const uint32_t *a, int32_t tam_a,
                  const uint32_t *b, int32_t tam_b);

// Devolve um texto novo. Quem chama precisa devolver com titulo_liberar.
char *titulo_sem_artigo(const char *titulo);
void titulo_liberar(char *texto);
```

Os asteriscos são **ponteiros**: em vez do texto, a função recebe o **endereço** de onde ele está na memória. É a palavra que mais vai aparecer daqui em diante.

## Compilar junto com o aplicativo

O C precisa ser compilado para cada tipo de aparelho. Quem faz isso é o **gancho de build**: um arquivo em `hook/build.dart` que o Dart executa sozinho antes de montar o programa.

```arvore
titulos_nativos/          # um pacote só para isso
├── hook/build.dart       # manda compilar o C
├── lib/
│   ├── titulos.dart      # o que o resto do aplicativo usa
│   └── src/titulos_nativo.dart   # as declarações das funções
└── src/
    ├── titulos.h
    └── titulos.c
```

```dart hook/build.dart
import 'package:hooks/hooks.dart';
import 'package:native_toolchain_c/native_toolchain_c.dart';

void main(List<String> args) => build(args, (input, output) async {
  await CBuilder.library(
    name: 'titulos',
    assetName: 'src/titulos_nativo.dart',
    sources: ['src/titulos.c'],
  ).run(input: input, output: output);
});
```

O comando `flutter create --template=package_ffi titulos_nativos` cria um pacote com essa forma. Os ganchos existem desde o Dart 3.10. Tutoriais mais antigos pedem para editar arquivos do Gradle e do Xcode, e hoje isso não é mais necessário.

## Apresentar a função ao Dart

```dart lib/src/titulos_nativo.dart
import 'dart:ffi';

import 'package:ffi/ffi.dart';

@Native<Int32 Function(Pointer<Uint32>, Int32, Pointer<Uint32>, Int32)>(isLeaf: true)
external int distancia(Pointer<Uint32> a, int tamA, Pointer<Uint32> b, int tamB);

@Native<Pointer<Utf8> Function(Pointer<Utf8>)>(symbol: 'titulo_sem_artigo')
external Pointer<Utf8> tituloSemArtigo(Pointer<Utf8> titulo);

@Native<Void Function(Pointer<Utf8>)>(symbol: 'titulo_liberar')
external void tituloLiberar(Pointer<Utf8> texto);
```

- `external` quer dizer “o corpo está em outro lugar”.
- Dentro de `@Native` vão os tipos **do C**. Na linha de baixo, os do Dart. O C tem números de vários tamanhos, e o Dart, um `int` só.
- `isLeaf: true` deixa a chamada mais curta. Vale para funções rápidas que nunca chamam o Dart de volta.

> **O Dart acredita em você.** Se o C espera dois números e a declaração diz um, nada avisa. O programa lê lixo ou cai. Para uma biblioteca de verdade, com dezenas de funções, use o **FFIgen**: ele lê o arquivo `.h` e escreve estas linhas.

## Emprestar memória e devolver

O texto do Dart precisa ser copiado para um lugar que o C alcance. A `Arena` guarda tudo o que foi pedido e devolve no fim do bloco, mesmo se der erro no meio:

```dart lib/titulos.dart
import 'dart:ffi';
import 'dart:typed_data';

import 'package:ffi/ffi.dart';

import 'src/titulos_nativo.dart' as c;

/// Quantas letras separam um texto do outro.
int distanciaEntre(String a, String b) => using((arena) {
  Pointer<Uint32> copiar(String texto) {
    final letras = Uint32List.fromList(texto.runes.toList());
    return arena<Uint32>(letras.length + 1)..asTypedList(letras.length).setAll(0, letras);
  }

  return c.distancia(copiar(a), a.runes.length, copiar(b), b.runes.length);
});

/// “O Cortiço” vira “Cortiço”, para a ordem alfabética.
String semArtigo(String titulo) => using((arena) {
  final novo = c.tituloSemArtigo(titulo.toNativeUtf8(allocator: arena));
  if (novo == nullptr) throw StateError('faltou memória no código em C');
  try {
    return novo.toDartString();
  } finally {
    c.tituloLiberar(novo);
  }
});
```

```dart
print(distanciaEntre('Dom Casmuro', 'Dom Casmurro'));
print(distanciaEntre('cortico', 'cortiço'));
print(semArtigo('O Cortiço'));
print(semArtigo('Vidas Secas'));
```

```text
1
1
Cortiço
Vidas Secas
```

Em `semArtigo` há **duas** memórias. A que nós pedimos, a arena devolve. A que o C pediu, só o C sabe devolver, e por isso existe `titulo_liberar`. Misturar as duas é um erro clássico.

Repare também na fronteira: quem importa `titulos.dart` vê `String` entrando e `String` saindo. **Nenhum `Pointer` escapa do pacote.**

## O que custa esquecer

Chamamos `titulo_sem_artigo` 500 mil vezes, com um título de 200 letras, no Linux, olhando a memória do processo:

| | A memória cresceu |
| --- | --- |
| Devolvendo com `titulo_liberar` | nada |
| Sem devolver | **107 MB** |

Nenhum erro, nenhum aviso. No celular, o sistema encerra o aplicativo, e o relatório de falhas mostra um lugar que não tem nada a ver.

## E se a memória precisa durar

Às vezes os dados ficam no C por muito tempo, como o índice com todos os títulos. Quem devolve é um método `fechar`. E para o dia em que alguém esquecer, há o `NativeFinalizer`, que devolve quando o objeto Dart é recolhido:

```dart lib/indice.dart
/// Os títulos do acervo, copiados uma vez para a memória do C.
final class IndiceDeTitulos implements Finalizable {
  IndiceDeTitulos._(this._titulos, this._letras, this._inicios) {
    // Rede de segurança, para quem esquecer do fechar().
    _faxina
      ..attach(this, _letras.cast(), detach: this)
      ..attach(this, _inicios.cast(), detach: this);
  }

  static final _faxina = NativeFinalizer(calloc.nativeFree);

  final List<String> _titulos;
  final Pointer<Uint32> _letras;
  final Pointer<Int32> _inicios;
  var _aberto = true;

  void fechar() {
    if (!_aberto) return;
    _aberto = false;
    _faxina.detach(this);
    calloc
      ..free(_letras)
      ..free(_inicios);
  }
}
```

O `_aberto` evita devolver duas vezes, que também derruba o programa.

## Vale a pena? Medimos

Procuramos o título mais parecido entre **20 mil**, de três jeitos, com a mesma conta. Programa compilado, no Linux, mediana de 25 repetições:

| Jeito | Tempo |
| --- | --- |
| Tudo em Dart | 17,6 ms |
| C, com **uma chamada por livro** | **22 ms** |
| C, com **uma chamada só** para a lista toda | 5,7 ms |

O C por livro perdeu do Dart. A conta é rápida, mas cada chamada copia dois textos para a outra memória, 20 mil vezes. Na terceira linha, os títulos foram copiados **uma vez**, quando o índice foi criado, e só a busca atravessa.

A lição vale para qualquer ponte: **atravesse poucas vezes, com muita coisa**. E meça antes. Os 17,6 ms do Dart, em um [isolate](/conceitos/isolates-em-dart), já bastariam para muita busca.

> Os números são de um computador, com aqueles títulos. No seu celular serão outros. O que se repete é a ordem: a cópia por chamada come o ganho.

## A chamada segura a tela

O FFI é **direto**: enquanto o C trabalha, o Dart espera parado. Se demorar mais que alguns milissegundos, leve para outro isolate com `Isolate.run`. As funções marcadas com `@Native` funcionam lá também.

## Quando usar

- **Já existe uma biblioteca pronta** em C ou Rust: um leitor de PDF, um banco de dados, um codificador de áudio. É o caso mais comum, e o `sqlite3` do Dart é um exemplo.
- **Muita conta sobre dados grandes**, depois de medir a versão em Dart.
- **Para chamar Kotlin ou Swift**, prefira o [Pigeon](/conceitos/platform-channels-e-pigeon-no-flutter). O JNIgen e o FFIgen também chegam lá, sem canais, mas deixam a memória e a linha de execução por sua conta.
- **Na web não há `dart:ffi`.** O pacote precisa de um caminho em Dart para lá.

> [!sim] Uma casca fina
>
> O pacote expõe funções em Dart comum, com `String` e `List`. Ponteiro, cópia e devolução ficam em um arquivo só, com teste.

> [!nao] Trocar por C para ficar rápido
>
> Reescrever um trecho sem medir. Você ganha um compilador a mais, um risco de queda sem mensagem e, como na tabela, talvez um código mais lento.

> [!atencao] Texto com acento
>
> No C, “ç” ocupa dois bytes em UTF-8. Uma conta feita byte a byte diz que “cortico” e “cortiço” têm distância 2. Por isso passamos o código de cada letra, com `runes`, e não o texto cru.
