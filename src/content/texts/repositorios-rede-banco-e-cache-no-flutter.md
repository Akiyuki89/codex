> [!definicao]
>
> **Repositório** é a classe que entrega um tipo de dado ao aplicativo e **decide de onde ele vem**: da memória, do banco do aparelho ou do servidor. Quem pede recebe livros. De onde vieram, há quanto tempo e o que fazer sem rede é assunto dele.

> [!analogia] O farmacêutico
>
> Você pede um remédio no balcão. O farmacêutico olha a **gaveta** atrás dele. Se não tem, vai ao **depósito**. Se o depósito acabou, liga para o **distribuidor**. Você não escolhe onde ele procura, e nem fica sabendo. Ele também olha a **validade** antes de entregar, porque ter na gaveta não basta.

```animacao
farmaceutico-do-bairro-fl
```

## Três lugares, três velocidades

| Lugar | Demora | Some quando | Serve para |
| --- | --- | --- | --- |
| **Memória** | Nada | O aplicativo fecha | Voltar à tela que você acabou de ver |
| **Banco** | Pouco | A pessoa desinstala | Abrir já com conteúdo, e sem rede |
| **Rede** | Muito, e pode falhar | — | A verdade |

Sem um repositório, cada tela decide sozinha. Uma mostra o guardado, outra espera a rede, uma terceira guarda e esquece de apagar. A pessoa vê três versões do mesmo livro.

## Que estratégia para que dado

| Dado | Estratégia | Por quê |
| --- | --- | --- |
| Lista do acervo | **Guardado primeiro**, novo por trás | Um livro a mais ou a menos não atrapalha |
| Capa, sinopse | Guardado, com validade longa | Quase nunca muda |
| “Está na estante?” | **Rede primeiro**, guardado com aviso | A pessoa vai sair de casa por causa disso |
| Saldo da multa | Rede, sem guardar | Valor velho gera briga no balcão |
| Rascunho de resenha | Só o banco, até enviar | É da pessoa, não do servidor |

Repare que a escolha é **por dado**, e não por aplicativo. É por isso que ela mora no repositório daquele dado.

## Guardado primeiro, novo por trás

A tela abre com o que há e se corrige sozinha. O nome em inglês é *stale-while-revalidate*: mostrar o velho enquanto confere.

Primeiro, o que o repositório devolve. Um dado sem idade engana, então a idade vai junto:

```dart acervo.dart
class Livro {
  const Livro(this.id, this.titulo);
  final String id;
  final String titulo;

  @override
  String toString() => titulo;
}

/// Um valor e a hora em que o servidor o confirmou.
class Visto<T> {
  const Visto(this.valor, this.em, {this.conferindo = false, this.semRede = false});

  final T valor;
  final DateTime em;

  /// Ainda estamos buscando um mais novo.
  final bool conferindo;

  /// Tentamos, e não deu. Este é o que temos.
  final bool semRede;
}

abstract interface class AcervoNaRede {
  Future<List<Livro>> todos();
  Future<Livro> um(String id);
}

abstract interface class AcervoNoBanco {
  Future<Visto<List<Livro>>?> ler();
  Future<void> trocar(List<Livro> livros, DateTime em);
  Future<void> limpar();
}

class SemRede implements Exception {
  const SemRede();
}
```

E o repositório, com as três decisões em ordem:

```dart acervo_guardado.dart
import 'acervo.dart';

class AcervoGuardado {
  AcervoGuardado(this._rede, this._banco, this._agora, {this.validade = const Duration(minutes: 10)});

  final AcervoNaRede _rede;
  final AcervoNoBanco _banco;
  final DateTime Function() _agora;
  final Duration validade;

  /// A lista guardada, se houver, e depois a do servidor.
  Stream<Visto<List<Livro>>> todos({bool forcar = false}) async* {
    final guardado = await _banco.ler();
    final novo = guardado != null && _agora().difference(guardado.em) < validade;

    if (guardado != null) {
      if (novo && !forcar) {
        yield guardado; // recente o bastante: nem incomoda o servidor
        return;
      }
      yield Visto(guardado.valor, guardado.em, conferindo: true);
    }

    try {
      final livros = await _rede.todos();
      final hora = _agora();
      await _banco.trocar(livros, hora);
      yield Visto(livros, hora);
    } on SemRede {
      if (guardado == null) rethrow; // nada para mostrar: a tela precisa saber
      yield Visto(guardado.valor, guardado.em, semRede: true);
    }
  }

  final _abertos = <String, Visto<Livro>>{};
  final _indoBuscar = <String, Future<Livro>>{};

  /// Um livro. A memória responde antes, e pedidos iguais andam juntos.
  Future<Livro> um(String id) {
    if (_abertos[id] case final visto? when _agora().difference(visto.em) < validade) {
      return Future.value(visto.valor);
    }
    return _indoBuscar[id] ??= _buscar(id).whenComplete(() {
      _indoBuscar.remove(id);
    });
  }

  Future<Livro> _buscar(String id) async {
    final livro = await _rede.um(id);
    _abertos[id] = Visto(livro, _agora());
    return livro;
  }

  /// Outra pessoa vai entrar neste aparelho.
  Future<void> esquecer() async {
    _abertos.clear();
    await _banco.limpar();
  }
}
```

O `async*` com `yield` cabe bem aqui: a função entrega **mais de uma resposta**, na ordem, e a tela com `StreamBuilder` redesenha a cada uma.

## Um dia na vida do repositório

Com um relógio que nós controlamos, dá para ver cada caminho:

```dart
import 'acervo.dart';
import 'acervo_guardado.dart';

class Servidor implements AcervoNaRede {
  var livros = const [Livro('1', 'Iracema')];
  bool noAr = true;
  int pedidos = 0;

  T _responder<T>(T valor) {
    pedidos++;
    return noAr ? valor : throw const SemRede();
  }

  @override
  Future<List<Livro>> todos() async => _responder(livros);
  @override
  Future<Livro> um(String id) async => _responder(livros.first);
}

class BancoNaMemoria implements AcervoNoBanco {
  Visto<List<Livro>>? _linhas;
  @override
  Future<Visto<List<Livro>>?> ler() async => _linhas;
  @override
  Future<void> trocar(List<Livro> livros, DateTime em) async => _linhas = Visto(livros, em);
  @override
  Future<void> limpar() async => _linhas = null;
}

Future<void> main() async {
  var relogio = DateTime(2027, 3, 1, 9);
  final servidor = Servidor();
  final acervo = AcervoGuardado(servidor, BancoNaMemoria(), () => relogio);

  Future<void> abrir(String quando) async {
    print(quando);
    await for (final v in acervo.todos()) {
      final marca = v.conferindo ? ' (conferindo)' : (v.semRede ? ' (sem rede)' : '');
      print('  ${v.valor} das ${v.em.hour}h${'${v.em.minute}'.padLeft(2, '0')}$marca');
    }
  }

  await abrir('9h00, primeira vez');
  relogio = DateTime(2027, 3, 1, 9, 5);
  await abrir('9h05');
  servidor.livros = const [Livro('1', 'Iracema'), Livro('2', 'Senhora')];
  relogio = DateTime(2027, 3, 1, 9, 30);
  await abrir('9h30');
  servidor.noAr = false;
  relogio = DateTime(2027, 3, 1, 12);
  await abrir('12h00, no metrô');
  print('pedidos ao servidor: ${servidor.pedidos}');

  servidor
    ..noAr = true
    ..pedidos = 0;
  await Future.wait([for (var i = 0; i < 10; i++) acervo.um('1')]);
  print('dez telas pedindo o mesmo livro: ${servidor.pedidos} pedido');
}
```

```text
9h00, primeira vez
  [Iracema] das 9h00
9h05
  [Iracema] das 9h00
9h30
  [Iracema] das 9h00 (conferindo)
  [Iracema, Senhora] das 9h30
12h00, no metrô
  [Iracema, Senhora] das 9h30 (conferindo)
  [Iracema, Senhora] das 9h30 (sem rede)
pedidos ao servidor: 3
dez telas pedindo o mesmo livro: 1 pedido
```

Às 9h05 ninguém esperou nada. Às 9h30 a pessoa viu a lista antiga **na hora** e, em seguida, a nova. No metrô, viu a das 9h30, com a hora escrita. Em nenhum momento houve uma tela em branco.

> **As chaves no `whenComplete` não são enfeite.** Na primeira versão escrevemos `whenComplete(() => _indoBuscar.remove(id))`. O `remove` **devolve** o que tirou, que é o próprio `Future`, e o `whenComplete` espera por tudo o que recebe de volta. O pedido passou a esperar por si mesmo, e o programa terminou sem erro e sem a última linha. Foi o teste das dez telas que mostrou.

## O que a tela faz com isso

| Chegou | A tela mostra |
| --- | --- |
| Ainda nada | O esqueleto da lista |
| `conferindo` | A lista, com uma linha fina de progresso no alto |
| Normal | A lista |
| `semRede` | A lista e “Atualizado às 9h30. Sem conexão.” |
| Erro, sem nada guardado | A mensagem e o botão de tentar de novo |

O puxar para atualizar chama `todos(forcar: true)`. A pessoa pediu, então a validade não conta.

## Quando gravar

Ler é a metade fácil. Quem escreve precisa responder a uma pergunta: **e se cair a rede?**

- **Servidor primeiro.** Manda, espera, guarda a resposta. É o certo para reserva e pagamento.
- **Banco primeiro.** Guarda, mostra e manda depois. Serve para anotações, favoritos, resenhas. Precisa de uma fila, e está em [aplicativo offline primeiro](/conceitos/aplicativo-offline-primeiro-no-flutter).

Nos dois casos, depois de gravar, o guardado **muda junto**. O erro comum é gravar no servidor e deixar o banco com o valor antigo: a pessoa muda o nome, volta, e o nome velho está lá.

## Quem o repositório não conhece

- **A tela.** Ele devolve `semRede: true`, e não a frase.
- **Outro repositório.** Se o empréstimo precisa do acervo, quem junta é um caso de uso ou o `ViewModel`. O guia oficial do Flutter diz o mesmo.
- **O formato do servidor.** O JSON vira `Livro` antes de chegar aqui. Veja [mapear dados](/conceitos/mapear-dados-entre-camadas-no-flutter).

E ele existe **uma vez** no aplicativo. Se cada tela criar o seu, cada uma tem uma memória diferente, e `_indoBuscar` não junta pedido nenhum.

## Precisa sempre?

Se o dado é lido em uma tela, sem cache e sem outra fonte, uma classe que chama a API basta. Ela já isola o formato. Vire repositório quando aparecer a **segunda fonte** ou a **segunda tela**.

> [!sim] Hora à vista
>
> A idade viaja com o dado até a tela. “Atualizado às 9h30” resolve metade das reclamações de informação errada.

> [!nao] Cache para sempre
>
> Um `Map` que só cresce, sem validade e sem limite. Ocupa memória, e o livro devolvido ontem continua emprestado até a pessoa matar o aplicativo.

> [!atencao] O logout é parte do contrato
>
> Memória, banco, imagens e pedidos em andamento. Um pedido que começou antes da saída pode gravar **depois** da limpeza. Descarte o repositório inteiro e crie outro para quem entrar.
