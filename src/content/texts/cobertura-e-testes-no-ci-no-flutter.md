> [!definicao]
>
> **Cobertura** é a parte das linhas do seu código que rodou durante os testes. **CI** (*continuous integration*, integração contínua) é um computador que pega cada mudança e roda as conferências, sem ninguém lembrar.

> [!analogia] O gramado visto do alto
>
> O jardineiro cortou o campo de futebol. Do chão, parece pronto. De cima da arquibancada, saltam à vista **duas faixas** que o cortador pulou. A vista do alto mostra onde ele **não passou**. O que ela não diz é se onde ele passou ficou bem cortado: uma lâmina cega também deixa rastro.

```animacao
faixas-no-gramado-fl
```

## Medir

```bash
flutter test --coverage
```

O resultado vai para `coverage/lcov.info`, um texto que várias ferramentas leem. Para vê-lo como páginas, com cada linha pintada, o programa `genhtml`, do pacote **lcov**, faz a conversão:

```bash
genhtml coverage/lcov.info -o coverage/html
```

## O número engana

Fizemos um projeto com duas funções. Esta tem um teste, que confere três dias de atraso:

```dart lib/multa.dart
int multa(int dias) {
  if (dias <= 0) return 0;
  if (dias > 20) {
    return 1000;
  }
  return dias * 50;
}
```

A outra está em `lib/esquecido.dart`, e **nenhum** teste a usa. Rodamos `flutter test --branch-coverage`. O arquivo gerado, sem nenhum corte:

```text coverage/lcov.info
SF:lib/multa.dart
DA:1,1
DA:2,1
DA:3,1
DA:6,1
LF:4
LH:4
BRDA:1,0,0,1
BRDA:2,0,0,0
BRDA:3,0,0,0
end_of_record
```

`SF` é o arquivo. `DA:2,1` quer dizer que a linha 2 rodou uma vez. `LF` são as linhas que contam, e `LH`, as que rodaram: **4 de 4, cobertura de 100%**.

Agora olhe com calma. São duas mentiras:

1. **O teste nunca experimentou zero dias, nem trinta.** A linha 2 rodou, porque o `if` foi avaliado. A parte de dentro, não. As linhas `BRDA`, que contam os **caminhos**, mostram isso: dois dos três têm zero no fim. Elas só existem com a opção `--branch-coverage`.
2. **O arquivo esquecido sumiu.** Ele não está com 0%. Ele não está na lista. O projeto parece melhor do que é.

E existe uma terceira, que nenhum relatório mostra: um teste que chama tudo e **não confere nada** também dá 100%.

## Um relatório mais honesto

O programa abaixo lê o `lcov.info`, deixa de fora o que é gerado e **conta como zero** os arquivos que faltam:

```dart tool/cobertura.dart
import 'dart:io';

class ArquivoCoberto {
  ArquivoCoberto(this.caminho);

  final String caminho;
  int linhas = 0, rodaram = 0, caminhos = 0, percorridos = 0;
}

final _gerado = RegExp(r'\.(g|freezed|gr|mocks)\.dart$|/l10n/');

Map<String, ArquivoCoberto> lerLcov(String texto) {
  final mapa = <String, ArquivoCoberto>{};
  ArquivoCoberto? atual;
  for (final linha in texto.split('\n')) {
    final [chave, ...resto] = linha.trim().split(':');
    final valor = resto.join(':');
    switch (chave) {
      case 'SF':
        atual = ArquivoCoberto(valor.replaceAll(r'\', '/'));
        if (!_gerado.hasMatch(atual.caminho)) mapa[atual.caminho] = atual;
      case 'LF':
        atual!.linhas = int.parse(valor);
      case 'LH':
        atual!.rodaram = int.parse(valor);
      case 'BRDA':
        atual!.caminhos++;
        final vezes = int.tryParse(valor.split(',').last) ?? 0;
        if (vezes > 0) atual.percorridos++;
    }
  }
  return mapa;
}

/// [doProjeto]: os caminhos de lib/, para achar quem ficou de fora.
List<String> relatorio(String lcov, Iterable<String> doProjeto) {
  final vistos = lerLcov(lcov);
  String parte(int a, int b) => b == 0 ? '--' : '${(a / b * 100).round()}%';
  return [
    for (final c in vistos.values)
      '${c.caminho.padRight(22)} linhas ${parte(c.rodaram, c.linhas)}, '
          'caminhos ${parte(c.percorridos, c.caminhos)}',
    for (final caminho in doProjeto)
      if (!vistos.containsKey(caminho) && !_gerado.hasMatch(caminho))
        '${caminho.padRight(22)} nenhum teste passou por aqui',
  ];
}

void main() {
  final arquivos = Directory('lib')
      .listSync(recursive: true)
      .map((f) => f.path.replaceAll(r'\', '/'))
      .where((caminho) => caminho.endsWith('.dart'));
  final lcov = File('coverage/lcov.info').readAsStringSync();
  relatorio(lcov, arquivos).forEach(stdout.writeln);
}
```

Entregamos a ele o arquivo que saiu do teste e a lista do projeto:

```text
lib/multa.dart         linhas 100%, caminhos 33%
lib/esquecido.dart     nenhum teste passou por aqui
```

Um terço dos caminhos, e um arquivo inteiro no escuro. O mesmo projeto, visto com outra régua.

## Quanto é bom?

Não existe um número. O que existe é onde ele importa:

| Pasta | Espere |
| --- | --- |
| regras e casos de uso | perto de tudo, com os caminhos |
| conversa com servidor e banco | os códigos de erro que você trata |
| telas | os estados: vazio, erro, cheio |
| `main.dart`, rotas, código gerado | não persiga |

Uma regra que funciona em time: **a cobertura das regras não pode cair**. É melhor que "80% em tudo". Uma meta geral se cumpre escrevendo testes do que é fácil, e quem lê o número acha que o difícil está protegido.

## No CI

Um exemplo completo no [GitHub Actions](/conceitos/o-que-e-github-actions):

```yaml .github/workflows/testes.yaml
name: testes
on:
  pull_request:
  push:
    branches: [main]

concurrency: # uma mudança nova cancela a rodada antiga
  group: testes-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  conferir:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          flutter-version: 3.50.4 # a mesma do time
          cache: true
      - run: flutter pub get --enforce-lockfile
      - run: dart format --output=none --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test --branch-coverage --exclude-tags golden
      - run: dart run tool/cobertura.dart
      - run: flutter test --tags golden
      - if: failure() # guarda as figuras da diferença
        uses: actions/upload-artifact@v7
        with:
          name: goldens
          path: test/**/failures/
```

Cada escolha tem um motivo:

- **Versão exata do Flutter.** Com `stable` solto, uma versão nova chega em uma terça-feira qualquer, muda um [golden](/conceitos/golden-tests-no-flutter), e o time acha que a culpa é da mudança em revisão.
- **`--enforce-lockfile`.** Os pacotes são os do arquivo, ou a rodada para. Veja [dependências seguras](/conceitos/dependencias-seguras-no-flutter).
- **O rápido vem antes.** Formatação errada aparece em segundos, sem gastar dez minutos de testes.
- **O relatório só informa.** Ele aparece na rodada e não reprova ninguém. Quem lê decide.
- **Goldens por último e sempre ali.** O mesmo sistema, a mesma versão, a mesma foto.
- **`timeout-minutes`.** Um teste preso não consome a cota do mês.

No GitHub Actions, o `flutter test` percebe onde está e troca o formato da saída: cada teste vira um bloco que se abre.

### Quando demora

O comando já usa vários processos ao mesmo tempo. Se ainda assim passar de alguns minutos, divida entre máquinas:

```yaml
strategy:
  matrix:
    parte: [0, 1, 2]
steps:
  - run: flutter test --total-shards=3 --shard-index=${{ matrix.parte }}
```

Antes de dividir, meça. Quase sempre há dois ou três arquivos lentos, com espera de verdade no lugar do [relógio falso](/conceitos/testar-navegacao-e-tempo-no-flutter).

### O que roda quando

| Momento | O que roda | Tempo aceitável |
| --- | --- | --- |
| No seu computador, antes de enviar | os testes da pasta em que mexeu | segundos |
| A cada mudança enviada | formato, análise, unidade, widget, goldens | até uns 10 minutos |
| Uma vez por noite | integração em emulador, aparelhos, avisos de segurança | o que precisar |
| Antes de publicar | tudo, mais uma passada à mão | |

Os tempos são um costume de times, e não uma regra. O que conta é a pessoa **esperar** o resultado antes de ir fazer outra coisa.

## Verde precisa querer dizer algo

- **Bloqueie** a junção quando o CI falha. Aviso que se pode ignorar é ignorado.
- **Trate o instável no dia.** Dois testes que falham à toa ensinam o time a não olhar.
- **Nunca** ligue nova tentativa automática para tudo. Ela esconde o defeito que só aparece às vezes, que é justamente o pior.

- [ ] O CI usa a mesma versão do Flutter que o time
- [ ] Sei quais arquivos nenhum teste toca
- [ ] A junção é bloqueada quando algo falha
- [ ] A rodada termina antes do café

> [!sim] Quando usar
>
> O CI, desde o primeiro dia, mesmo com três testes. A cobertura, de tempos em tempos, para descobrir pastas sem nenhum teste.

> [!nao] Quando não usar
>
> Como meta de desempenho de pessoas. O número sobe na semana, e os testes que o fizeram subir não conferem nada.

> [!atencao] Resumindo
>
> Suba na arquibancada para ver as faixas que faltaram, e desça para conferir a lâmina. O resto é um computador que faz isso toda vez, com a mesma ferramenta, sem esquecer.
