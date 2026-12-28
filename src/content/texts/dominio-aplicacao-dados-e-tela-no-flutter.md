> [!definicao]
>
> As quatro camadas respondem a quatro perguntas. **Domínio**: o que é permitido? **Aplicação**: o que acontece, e em que ordem? **Dados**: onde isso está guardado? **Tela**: como a pessoa vê?

> [!analogia] O hospital
>
> O **médico** decide o tratamento. A **enfermagem** executa os passos, na ordem e na hora. A **farmácia** sabe em que prateleira está o remédio e de que fornecedor veio. A **recepção** conversa com a família, em palavras que ela entende. O médico não procura caixa na prateleira. E a recepção não muda a dose, por mais simpática que seja.

```animacao
hospital-do-bairro-fl
```

## Cada camada, uma pergunta

| Camada | Sabe | Não sabe | Importa |
| --- | --- | --- | --- |
| **Domínio** | Que se renova duas vezes no máximo | Que existe celular | Só Dart |
| **Aplicação** | Que primeiro confere, depois salva, depois agenda o lembrete | Se salva em SQLite ou na nuvem | O domínio |
| **Dados** | O endereço, o nome do campo, a tabela | Por que alguém quer aquilo | O domínio, os contratos da aplicação e os pacotes |
| **Tela** | A frase, a cor, o botão que gira | A regra | A aplicação e o Flutter |

Um truque para saber se algo é domínio: imagine a biblioteca em 1950, com fichas de papel. A regra das duas renovações já existia. O aviso no celular, não.

## Um pedido atravessando as quatro

A mesma renovação do artigo anterior, agora com cada parte no seu lugar. Começamos pelo centro.

**Domínio.** A entidade decide:

```dart dominio.dart
sealed class Resposta {
  const Resposta();
}

class Renovado extends Resposta {
  const Renovado(this.novo);
  final Emprestimo novo;
}

class Recusado extends Resposta {
  const Recusado(this.motivo);
  final Motivo motivo;
}

enum Motivo { atrasado, limite, fila }

class Emprestimo {
  const Emprestimo(this.id, this.devolverEm, {this.renovacoes = 0, this.fila = 0});

  final String id;
  final DateTime devolverEm;
  final int renovacoes;
  final int fila;

  Resposta renovar(DateTime hoje) {
    final dia = DateTime(hoje.year, hoje.month, hoje.day); // o último dia ainda vale
    if (dia.isAfter(devolverEm)) return const Recusado(Motivo.atrasado);
    if (renovacoes >= 2) return const Recusado(Motivo.limite);
    if (fila > 0) return const Recusado(Motivo.fila);
    final prazo = devolverEm.add(const Duration(days: 14));
    return Renovado(Emprestimo(id, prazo, renovacoes: renovacoes + 1));
  }
}
```

**Aplicação.** O caso de uso conta a história, passo a passo. Ele diz **do que precisa** com duas interfaces, e não quem vai atender:

```dart aplicacao.dart
import 'dominio.dart';

abstract interface class Emprestimos {
  Future<Emprestimo> buscar(String id);
  Future<void> salvar(Emprestimo emprestimo);
}

abstract interface class Lembretes {
  Future<void> marcar(String id, DateTime dia);
}

class RenovarEmprestimo {
  RenovarEmprestimo(this._emprestimos, this._lembretes, this._agora);

  final Emprestimos _emprestimos;
  final Lembretes _lembretes;
  final DateTime Function() _agora;

  Future<Resposta> call(String id) async {
    final atual = await _emprestimos.buscar(id);
    final resposta = atual.renovar(_agora());

    if (resposta case Renovado(:final novo)) {
      await _emprestimos.salvar(novo);
      await _lembretes.marcar(id, novo.devolverEm.subtract(const Duration(days: 1)));
    }
    return resposta;
  }
}
```

**Dados.** Quem atende. Aqui moram o JSON e o endereço:

```dart dados.dart
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'aplicacao.dart';
import 'dominio.dart';

class EmprestimosNaApi implements Emprestimos {
  EmprestimosNaApi(this._cliente);

  final http.Client _cliente;
  static final _base = Uri.parse('https://api.exemplo.com.br/emprestimos/');

  @override
  Future<Emprestimo> buscar(String id) async {
    final corpo = jsonDecode(await _cliente.read(_base.resolve(id)));
    return Emprestimo(
      id,
      DateTime.parse(corpo['devolver_em'] as String),
      renovacoes: corpo['renovacoes'] as int,
      fila: corpo['fila'] as int,
    );
  }

  @override
  Future<void> salvar(Emprestimo emprestimo) => _cliente.put(
    _base.resolve(emprestimo.id),
    body: jsonEncode({
      'devolver_em': emprestimo.devolverEm.toIso8601String().substring(0, 10),
      'renovacoes': emprestimo.renovacoes,
    }),
  );
}
```

**Tela.** Escolhe as palavras. Mostramos só essa parte, porque o resto é widget comum:

```dart tela.dart
import 'dominio.dart';

String frase(Resposta resposta) => switch (resposta) {
  Renovado(:final novo) => 'Pronto! Devolva até ${novo.devolverEm.day}/${novo.devolverEm.month}.',
  Recusado(motivo: Motivo.atrasado) => 'O prazo passou. Devolva o livro para renovar.',
  Recusado(motivo: Motivo.limite) => 'Você já renovou duas vezes.',
  Recusado(motivo: Motivo.fila) => 'Outra pessoa está esperando este livro.',
};
```

Juntando tudo, com um servidor de mentira:

```dart
import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'aplicacao.dart';
import 'dados.dart';
import 'tela.dart';

class LembretesNoTerminal implements Lembretes {
  @override
  Future<void> marcar(String id, DateTime dia) async => print('  lembrete em ${dia.day}/${dia.month}');
}

Future<void> main() async {
  final banco = {
    '42': {'devolver_em': '2027-03-02', 'renovacoes': 0, 'fila': 0},
    '43': {'devolver_em': '2027-03-02', 'renovacoes': 0, 'fila': 3},
  };
  final servidor = MockClient((pedido) async {
    print('  ${pedido.method} ${pedido.url.path} ${pedido.body}');
    return http.Response(jsonEncode(banco[pedido.url.pathSegments.last]), 200);
  });

  final renovar = RenovarEmprestimo(
    EmprestimosNaApi(servidor),
    LembretesNoTerminal(),
    () => DateTime(2027, 3),
  );
  for (final id in banco.keys) {
    print('livro $id');
    print('  ${frase(await renovar(id))}');
  }
}
```

```text
livro 42
  GET /emprestimos/42 
  PUT /emprestimos/42 {"devolver_em":"2027-03-16","renovacoes":1}
  lembrete em 15/3
  Pronto! Devolva até 16/3.
livro 43
  GET /emprestimos/43 
  Outra pessoa está esperando este livro.
```

No livro 43, repare no que **não** aconteceu: nada foi salvo, nenhum lembrete foi marcado. Essa ordem é responsabilidade da aplicação, e de mais ninguém.

## Onde vai o que dá dúvida

| Código | Camada | Por quê |
| --- | --- | --- |
| “O e-mail precisa ter @” | Tela, para avisar cedo. Domínio, se for uma regra | O campo ajuda a digitar. A regra garante |
| Formatar `R$ 12,50` | Tela | Outra tela, ou outro idioma, mostraria diferente |
| Calcular os 12,50 da multa | Domínio | O valor é o mesmo no balcão |
| Tentar de novo quando a rede cai | Dados | A regra não sabe que há rede |
| “Se estiver sem rede, mostra o guardado” | Dados | Idem |
| “Sem rede, não deixa **comprar**” | Aplicação | É uma decisão sobre a tarefa |
| Ordenar por mais recente | Tela, se só ela quer. Dados, se são milhares | Depende de quem precisa e do tamanho |
| Um plugin de câmera | Dados | É uma fonte, como o servidor |

Na dúvida entre duas, escolha a de **fora**. Trazer código para dentro depois é fácil. Tirar do centro algo que todo mundo já usa, não.

## E o guia do Flutter?

O guia oficial de arquitetura usa outros nomes. As ideias se encaixam:

| Aqui | No guia do Flutter |
| --- | --- |
| Tela | *UI layer*: `View` e `ViewModel` |
| Aplicação e domínio | *Domain layer*, **opcional**: casos de uso e modelos |
| Dados | *Data layer*: `Repository` e `Service` |

O guia começa com **duas** camadas, tela e dados, e trata a do meio como opcional, para quando a lógica cresce. É um bom conselho. Se um caso de uso só repassa a chamada, ele não está fazendo nada: deixe o `ViewModel` falar com o repositório.

O que não é opcional é a pergunta. Mesmo com duas camadas, a regra das duas renovações precisa de um lugar **com nome**, e não de um `if` no meio do `build`.

> [!sim] Domínio que se lê em voz alta
>
> `emprestimo.renovar(hoje)`. A pessoa do balcão entenderia essa linha, e poderia dizer se está errada.

> [!nao] Pasta `domain` com JSON dentro
>
> Uma entidade com `fromJson` e `@Column`. A pasta diz domínio, mas o servidor e o banco mandam nela. Mudou o campo, mudou a regra.

> [!atencao] O relógio é dado
>
> `DateTime.now()` no meio da regra a deixa impossível de testar. Passe a data, ou uma função `agora`. O mesmo vale para sorteio e para gerar identificadores.
