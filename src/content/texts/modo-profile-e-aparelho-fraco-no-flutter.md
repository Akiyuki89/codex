> [!definicao]
>
> O Flutter monta o aplicativo de três jeitos. O **debug** é para programar, com recarga rápida e conferências extras. O **release** é o que vai para a loja, com tudo otimizado. O **profile** fica no meio: roda quase tão rápido quanto o release e ainda deixa as ferramentas de medida se ligarem a ele. **Performance se mede em profile, em um celular de verdade.**

> [!analogia] O carro na ladeira
>
> Na oficina, com o capô aberto e dez fios ligados, o carro engasga, e ninguém reclama: está **em conserto**. Na estrada, com o capô fechado, ele anda, e não dá para ver o motor. Para descobrir por que ele morre na subida, o mecânico vai **de carona**, com o aparelho dele no colo. E não adianta testar vazio, no plano. Encha o porta-malas, chame a família e escolha **a ladeira do cliente**.

```animacao
mecanico-de-carona-fl
```

## Os três modos

| | debug | profile | release |
| --- | --- | --- | --- |
| Comando | `flutter run` | `flutter run --profile` | `flutter run --release` |
| Como o Dart roda | Traduzido na hora (**JIT**) | Compilado antes (**AOT**) | Compilado antes (**AOT**) |
| Hot reload | Sim | Não | Não |
| `assert` e conferências | Ligados | Desligados | Desligados |
| DevTools | Sim | Sim | Não |
| Emulador e simulador | Sim | Não | Não |
| Serve para | Programar | **Medir** | Publicar |

As duas siglas estão explicadas em [como o Dart é compilado](/conceitos/como-o-dart-e-compilado). O resumo: em debug, a tradução acontece **durante** o uso, e a primeira vez de cada tela pode engasgar por causa disso. Esse engasgo não existe na loja.

## Quanto o debug faz a mais

Não é só a tradução. Em debug, o próprio Flutter confere o seu trabalho a cada passo, com `assert`. Escrevemos uma lista de livros em que o item também se confere, como as peças do Flutter fazem, e contamos:

```dart conferencias.dart
int conferencias = 0;

bool confere(bool ok) {
  conferencias++;
  return ok;
}

class Livro {
  Livro(this.titulo, this.exemplares)
    : assert(confere(titulo.isNotEmpty)),
      assert(confere(exemplares >= 0));

  final String titulo;
  final int exemplares;
}

void main() {
  final acervo = [for (var i = 0; i < 5000; i++) Livro('Livro $i', i % 4)];
  print('${acervo.length} livros, $conferencias conferências');
}
```

```text com os asserts ligados, como em debug
5000 livros, 10000 conferências
```

```text com os asserts desligados, como em profile e release
5000 livros, 0 conferências
```

São dez mil conferências que a pessoa nunca vai pagar. O Flutter tem milhares de `assert` assim. Eles acham defeitos cedo, e por isso o debug é lento **de propósito**.

## Perguntar em que modo estamos

```dart
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('modo atual', () {
    print('debug: $kDebugMode, profile: $kProfileMode, release: $kReleaseMode');
  });
}
```

```text
debug: true, profile: false, release: false
```

São constantes. Um bloco `if (kDebugMode)` some por completo do programa publicado, sem deixar peso. É o lugar de um menu de testes ou de um atalho de login. O `flutter test`, como se vê, roda em debug: ele serve para **contar** trabalho, e não para cronometrar.

## Escolher o aparelho

O seu celular é, quase sempre, melhor que o do seu público. Um critério que funciona:

1. **Olhe os seus números.** O Play Console mostra os modelos e a memória dos aparelhos que têm o aplicativo.
2. **Pegue um da ponta de baixo**, e não o pior do mundo: o mais fraco que ainda representa um bom grupo.
3. **Compre usado.** Um Android de entrada de alguns anos atrás ensina mais do que qualquer artigo.
4. **Tenha um segundo, de 120 batidas.** Ele tem metade do [prazo por quadro](/conceitos/os-16-milissegundos-de-cada-quadro-no-flutter), e outros problemas aparecem.

Emulador não serve de substituto. Ele usa o processador e a placa do seu computador: algumas coisas saem mais rápidas que no celular, e outras, mais lentas.

## Uma medida que se pode repetir

Duas medidas só se comparam se foram feitas do mesmo jeito. Este é o roteiro:

- [ ] Modo profile, no mesmo aparelho, ligado pelo cabo.
- [ ] Economia de bateria **desligada**, e bateria acima da metade.
- [ ] Aparelho frio. Quente, ele diminui a velocidade sozinho.
- [ ] Os mesmos dados: use uma conta com um acervo **grande**, como o do pior cliente.
- [ ] A mesma ação, na mesma ordem. O melhor é um [teste de performance](/conceitos/testes-de-performance-no-flutter) que repete os toques.
- [ ] Três rodadas ou mais. Compare a do meio, e não a melhor.
- [ ] **Uma** mudança por vez entre uma medida e a outra.

**Do engasgo ao conserto**

```fluxo
Repita o problema em profile, no aparelho fraco
Descubra qual thread estourou: UI ou raster
Ache a função ou a camada responsável
Mude uma coisa só
Meça de novo, do mesmo jeito
```

> [!sim] Grave a tela dos dois jeitos
>
> Muita gente sente “pesado” e não sabe dizer onde. Um vídeo em câmera lenta do antes e do depois mostra o que o número não explica.

> [!nao] Otimizar porque o debug engasgou
>
> A lista que soluça em debug pode deslizar em profile. Confirme antes de reescrever. Metade dos “problemas de performance” acaba nesse passo.

> [!atencao] No VS Code, o modo se escolhe no `launch.json`
>
> Ponha `"flutterMode": "profile"` em uma configuração separada, com outro nome. Trocar a de sempre é a receita para programar dois dias em profile e achar que o hot reload quebrou.
