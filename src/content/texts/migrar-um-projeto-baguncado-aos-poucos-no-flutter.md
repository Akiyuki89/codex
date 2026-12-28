> [!definicao]
>
> **Migrar aos poucos** é trocar o código antigo pelo novo em pedaços pequenos, com o aplicativo **funcionando e sendo publicado** o tempo todo. Cada pedaço passa por quatro momentos: proteger, separar, comparar e apagar.

> [!analogia] A ponte ao lado
>
> A ponte velha range, e a cidade inteira passa por ela. Ninguém a derruba para depois construir outra. A nova sobe **ao lado**, pilar por pilar. Um dia ela aguenta uma bicicleta. Depois um carro, depois um ônibus, e a velha ainda está ali. Só quando **ninguém mais usa** a antiga é que vêm as máquinas.

```animacao
ponte-nova-ao-lado-fl
```

## Por que não do zero

A reescrita completa seduz. Ela também tem um histórico ruim, por três motivos:

- O aplicativo **para de melhorar** por meses. O concorrente, não.
- O código velho sabe coisas que ninguém escreveu. Aquele `if` estranho conserta um caso real de 2024.
- No dia da troca, tudo muda junto. Se algo quebra, não dá para saber o quê.

Aos poucos demora mais para “acabar”. Mas melhora desde a primeira semana, e **pode parar no meio** sem prejuízo.

## O paciente

Este é o Sebinho de três anos atrás. Um objeto global, usado por doze telas:

```dart gerente.dart
class GerenteDeEmprestimos {
  static final GerenteDeEmprestimos instance = GerenteDeEmprestimos();

  List<Map<String, dynamic>> itens = [];

  /// Devolve '' se deu certo, ou a mensagem de erro.
  String renovar(String id, DateTime agora) {
    for (var item in itens) {
      if (item['id'] == id) {
        if (item['renovacoes'] >= 2) return 'Limite de renovações.';
        if (agora.isAfter(item['prazo'])) return 'Empréstimo atrasado.';
        if (item['fila'] != null && item['fila'] > 0) return 'Há fila.';
        var novo = (item['prazo'] as DateTime).add(Duration(days: 14));
        // nao mexer!! (jun/24)
        if (novo.weekday == 7) novo = novo.add(Duration(days: 1));
        item['prazo'] = novo;
        item['renovacoes']++;
        return '';
      }
    }
    return 'Erro';
  }
}
```

Não há teste, a data é `dynamic`, e um comentário manda não mexer. Alguém pediu “sócio renova três vezes”. Por onde começar?

## 1. Proteger: um retrato do que existe

Antes de mudar, escrevemos o que o código **faz**. Não o que deveria fazer. É o **teste de caracterização**: você chama, vê o que sai e guarda como verdade.

```dart
import 'package:test/test.dart';

import 'gerente.dart';

void main() {
  Map<String, dynamic> item({int renovacoes = 0, int? fila, String prazo = '2027-03-10'}) => {
    'id': '1',
    'prazo': DateTime.parse(prazo),
    'renovacoes': renovacoes,
    'fila': fila,
  };

  test('retrato', () {
    void ver(String caso, Map<String, dynamic> dados, DateTime agora) {
      final gerente = GerenteDeEmprestimos()..itens = [dados];
      final resposta = gerente.renovar('1', agora);
      print('$caso: "$resposta" ${'${dados['prazo']}'.substring(0, 10)}');
    }

    final dia = DateTime(2027, 3, 8);
    ver('comum', item(), dia);
    ver('no limite', item(renovacoes: 2), dia);
    ver('com fila', item(fila: 1), dia);
    ver('cai no domingo', item(prazo: '2027-03-14'), dia);
    ver('no último dia, às 15h', item(), DateTime(2027, 3, 10, 15));
  });
}
```

```text
comum: "" 2027-03-24
no limite: "Limite de renovações." 2027-03-10
com fila: "Há fila." 2027-03-10
cai no domingo: "" 2027-03-29
no último dia, às 15h: "Empréstimo atrasado." 2027-03-10
```

Olhe a última linha. O prazo é dia 10, a pessoa renova no dia 10 à tarde, e o sistema diz “atrasado”. O prazo foi guardado como **meia-noite**. É um defeito, e está ali há três anos.

**Não conserte agora.** Anote. Misturar conserto com mudança de lugar impede de saber qual dos dois quebrou.

## 2. Separar: abrir uma fresta

As doze telas chamam `GerenteDeEmprestimos.instance.renovar(...)`. Precisamos de um ponto onde trocar a peça. Criamos uma interface com o que as telas **precisam**, e o código velho entra atrás dela, sem uma vírgula mudada:

```dart renovacao.dart
import 'gerente.dart';

sealed class Resposta {
  const Resposta();
}

class Renovou extends Resposta {
  const Renovou(this.prazo);
  final DateTime prazo;

  @override
  String toString() => 'até ${prazo.day}/${prazo.month}';
}

class Recusou extends Resposta {
  const Recusou(this.motivo);
  final Motivo motivo;

  @override
  String toString() => motivo.name;
}

enum Motivo { limite, atraso, fila, naoEncontrado }

abstract interface class Renovacao {
  Resposta renovar(String id, DateTime agora);
}

/// A ponte velha, com placa nova.
class RenovacaoVelha implements Renovacao {
  RenovacaoVelha(this._gerente);
  final GerenteDeEmprestimos _gerente;

  @override
  Resposta renovar(String id, DateTime agora) => switch (_gerente.renovar(id, agora)) {
    '' => Renovou(_gerente.itens.firstWhere((i) => i['id'] == id)['prazo'] as DateTime),
    'Limite de renovações.' => const Recusou(Motivo.limite),
    'Empréstimo atrasado.' => const Recusou(Motivo.atraso),
    'Há fila.' => const Recusou(Motivo.fila),
    _ => const Recusou(Motivo.naoEncontrado),
  };
}
```

As telas passam a receber uma `Renovacao`. **Duas ou três por semana.** Cada troca é pequena, publicável e sem mudança para quem usa. É a etapa mais chata e a que mais vale: a partir dela, ninguém de fora sabe o que há atrás da interface.

## 3. Construir: a peça nova

Agora sim, com tipos, sem estado global, com a regra em uma entidade:

```dart renovacao_nova.dart
import 'renovacao.dart';

class Emprestimo {
  const Emprestimo(this.id, this.prazo, {this.renovacoes = 0, this.fila = 0});

  final String id;
  final DateTime prazo;
  final int renovacoes;
  final int fila;

  Resposta renovar(DateTime agora) {
    if (_dia(agora).isAfter(_dia(prazo))) return const Recusou(Motivo.atraso);
    if (renovacoes >= 2) return const Recusou(Motivo.limite);
    if (fila > 0) return const Recusou(Motivo.fila);
    return Renovou(DateTime(prazo.year, prazo.month, prazo.day + 14));
  }

  static DateTime _dia(DateTime d) => DateTime(d.year, d.month, d.day);
}

class RenovacaoNova implements Renovacao {
  RenovacaoNova(Iterable<Emprestimo> emprestimos)
    : _porId = {for (final e in emprestimos) e.id: e};
  final Map<String, Emprestimo> _porId;

  @override
  Resposta renovar(String id, DateTime agora) =>
      _porId[id]?.renovar(agora) ?? const Recusou(Motivo.naoEncontrado);
}
```

## 4. Comparar: as duas pontes ao mesmo tempo

Lendo, a nova parece certa. Em vez de acreditar, damos cinco mil casos **às duas** e contamos as diferenças:

```dart
import 'dart:math';

import 'gerente.dart';
import 'renovacao.dart';
import 'renovacao_nova.dart';

void main() {
  final sorte = Random(7); // a mesma semente, os mesmos casos
  final diferencas = <String, (int, String)>{};

  for (var i = 0; i < 5000; i++) {
    final prazo = DateTime(2027, 3, 1 + sorte.nextInt(28));
    final agora = prazo.add(Duration(hours: sorte.nextInt(200) - 150));
    final renovacoes = sorte.nextInt(4);
    final fila = sorte.nextInt(3) == 0 ? 1 : 0;

    final velha = RenovacaoVelha(
      GerenteDeEmprestimos()
        ..itens = [
          {'id': '1', 'prazo': prazo, 'renovacoes': renovacoes, 'fila': fila},
        ],
    ).renovar('1', agora);
    final nova = RenovacaoNova([
      Emprestimo('1', prazo, renovacoes: renovacoes, fila: fila),
    ]).renovar('1', agora);

    if ('$velha' == '$nova') continue;
    final tipo = velha is Renovou && nova is Renovou ? 'prazos diferentes' : '${_nome(velha)} virou ${_nome(nova)}';
    final (quantos, _) = diferencas[tipo] ?? (0, '');
    diferencas[tipo] = (quantos + 1, 'prazo ${prazo.day}/${prazo.month}, agora $agora: $velha e $nova');
  }

  diferencas.forEach((tipo, d) => print('$tipo: ${d.$1} vezes\n  ${d.$2}'));
}

String _nome(Resposta r) => switch (r) {
  Renovou() => 'renovou',
  Recusou(:final motivo) => motivo.name,
};
```

```text
prazos diferentes: 158 vezes
  prazo 28/3, agora 2027-03-22 14:00:00.000: até 12/4 e até 11/4
atraso virou renovou: 184 vezes
  prazo 13/3, agora 2027-03-13 17:00:00.000: atraso e até 27/3
limite virou atraso: 335 vezes
  prazo 23/3, agora 2027-03-24 08:00:00.000: limite e atraso
atraso virou fila: 91 vezes
  prazo 19/3, agora 2027-03-19 22:00:00.000: atraso e fila
```

A comparação mostrou o que a leitura não mostrou. Cada diferença pede uma decisão, e **não** um palpite:

| Diferença | Quem está certo | O que fazer |
| --- | --- | --- |
| Prazos diferentes | A **velha** | Esquecemos o domingo. Era o “não mexer” de junho de 2024 |
| `atraso` virou `renovou` ou `fila`, no último dia | A **nova** | É o defeito que anotamos. Combinar com a biblioteca e avisar |
| `limite` virou `atraso` | Tanto faz | Só mudou a ordem das perguntas. Aceitar |

A primeira linha paga o trabalho todo. A regra do domingo estava em um comentário mal escrito, e a peça nova a teria apagado em silêncio. Ela entra em `renovar`, com um caso de teste, e a comparação roda de novo até sobrarem só as diferenças combinadas.

A mesma ideia funciona **em produção**. O aplicativo usa a resposta da velha, calcula a nova por baixo e registra as diferenças. Vale para cálculos e leituras. Nunca para algo que **grava**: a pessoa não quer duas reservas.

## 5. Trocar e apagar

Com a diferença explicada, uma [chave](/conceitos/feature-flags-no-flutter) escolhe a peça na montagem:

```dart
final Renovacao renovacao = chaves.ligada(Chave.renovacaoNova)
    ? RenovacaoNova(emprestimos)
    : RenovacaoVelha(GerenteDeEmprestimos.instance);
```

Cinco por cento, metade, todos. Depois de duas semanas tranquilas, **apague** a velha, a chave e o adaptador. E só agora faça o que foi pedido: “sócio renova três vezes” é uma linha na entidade, com um teste.

Migração sem a etapa de apagar deixa o projeto **pior**. São dois jeitos de fazer a mesma coisa, e quem chega copia o errado.

## A catraca

Enquanto você limpa um canto, alguém suja outro. Um teste guarda o número de hoje e só deixa **diminuir**:

```dart test/catraca_test.dart
import 'dart:io';

/// O que queremos ver sumir, e quantos ainda há.
const hoje = {
  'GerenteDeEmprestimos.instance': 12,
  'Map<String, dynamic>': 87,
};

List<String> conferir(Directory lib, Map<String, int> combinado) {
  final textos = [
    for (final f in lib.listSync(recursive: true).whereType<File>())
      if (f.path.endsWith('.dart')) f.readAsStringSync(),
  ];
  return [
    for (final MapEntry(key: trecho, value: limite) in combinado.entries)
      if (textos.fold(0, (n, t) => n + trecho.allMatches(t).length) case final agora when agora != limite)
        agora > limite
            ? '$trecho: eram $limite e agora são $agora. Use o jeito novo.'
            : '$trecho: caiu para $agora. Baixe o número no teste.',
  ];
}
```

```dart
import 'dart:io';

import 'catraca_test.dart';

void main() {
  final lib = Directory.systemTemp.createTempSync('sebinho');
  File('${lib.path}/a.dart').writeAsStringSync('GerenteDeEmprestimos.instance;' * 2);
  File('${lib.path}/b.dart').writeAsStringSync('Map<String, dynamic> x;');
  conferir(lib, {'GerenteDeEmprestimos.instance': 1, 'Map<String, dynamic>': 3}).forEach(print);
  lib.deleteSync(recursive: true);
}
```

```text
GerenteDeEmprestimos.instance: eram 1 e agora são 2. Use o jeito novo.
Map<String, dynamic>: caiu para 1. Baixe o número no teste.
```

Ele reclama também quando o número **cai**. É de propósito: obriga a baixar o limite, e o que foi limpo não volta. E o número no arquivo vira um placar que a equipe vê diminuir.

## Em que ordem

Não comece pelo mais feio. Comece pelo que **muda mais**. Código feio que ninguém toca há dois anos está quieto, e pode ficar.

```bash
git log --since="6 months ago" --name-only --pretty=format: -- lib \
  | sort | uniq -c | sort -rn | head -20
```

Os arquivos do topo da lista que também são grandes e sem teste são os primeiros da fila. Em geral são três ou quatro.

| Semana | O que sai |
| --- | --- |
| 1 | Análise ligada, catraca no lugar, um teste que abre o aplicativo |
| 2 | Retrato da primeira regra |
| 3 a 6 | A fresta, e as telas passando por ela |
| 7 | A peça nova e a comparação |
| 8 | A chave, a liberação, a limpeza |

E tudo isso ao lado dos pedidos normais. A regra do escoteiro ajuda: quem passa por um arquivo o deixa um pouco melhor, **no mesmo assunto** da tarefa. Uma faxina geral no meio de uma correção urgente atrapalha a revisão.

## Quando reescrever, sim

Se a tela tem trezentas linhas e a regra cabe em uma página, refazer é mais rápido que os cinco passos. Se o pacote de base foi abandonado e está em tudo, talvez não haja fresta possível. O critério é o tamanho: reescreva o que cabe em **uma semana**. Acima disso, vá aos poucos.

> [!sim] Mostrar o placar
>
> “Havia 12 telas no gerente velho, faltam 4.” Quem paga a conta entende esse número, e a equipe também.

> [!nao] A branch da migração
>
> Três meses em um ramo separado, enquanto o resto da equipe segue na `main`. No fim, juntar as duas é outro projeto, e a comparação já não vale.

> [!atencao] O comentário estranho é uma pista
>
> “Não mexer”, “gambiarra”, um número sem explicação. Antes de apagar, procure o commit com `git blame`. Em geral há uma pessoa e um caso real atrás dele, que merecem virar um teste com nome.
