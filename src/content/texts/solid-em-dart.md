> [!definicao]
>
> **SOLID** é o nome dado a cinco conselhos para dividir classes, um por letra. Nenhum é lei. Cada um descreve um **incômodo** que aparece quando o programa cresce, e um jeito de sair dele.

> [!analogia] O canivete e a caixa
>
> O canivete suíço tem faca, tesoura, saca-rolha e uma serrinha. Ótimo no bolso, em um passeio. Na oficina ele irrita: para afiar a faca, a tesoura vai junto. Se a serra quebra, vai tudo para o conserto. A **caixa de ferramentas** tem uma peça para cada coisa. Você troca uma sem perder as outras.

```animacao
canivete-e-caixa-fl
```

## S: um motivo para mudar

*Single responsibility*. A classe calcula, escreve e manda:

```dart
class Recibo {
  Recibo(this.dias);
  final int dias;

  Future<void> emitir() async {
    final valor = min(dias * 50, 1000); // a prefeitura muda
    final texto = '<b>Multa</b>: R\$ ${(valor / 100).toStringAsFixed(2)}'; // a desenhista muda
    await http.post(Uri.parse('https://...'), body: texto); // o servidor muda
  }
}
```

Os três comentários são três **pessoas** diferentes. Separadas, cada parte cabe em uma função:

```dart
import 'dart:math';

int multaEmCentavos(int dias) => min(dias * 50, 1000);

String recibo(int centavos) =>
    'Multa: R\$ ${(centavos / 100).toStringAsFixed(2).replaceFirst('.', ',')}';

void main() => print(recibo(multaEmCentavos(7)));
```

```text
Multa: R$ 3,50
```

Em Dart, isso não obriga a criar três classes. Uma função solta em um arquivo é uma separação perfeitamente boa.

## O: acrescentar sem reescrever

*Open/closed*. O desconto na multa depende do tipo de leitor, e o `switch` cresce a cada campanha:

```dart
int comDesconto(int multa, String tipo) => switch (tipo) {
  'estudante' => multa ~/ 2,
  'idoso' => 0,
  'socio' => max(0, multa - 200), // toda campanha mexe aqui, e no teste dos outros
  _ => multa,
};
```

Cada política vira um objeto, e a conta não sabe quantas existem:

```dart
abstract interface class Politica {
  int aplicar(int multa);
}

class Estudante implements Politica {
  const Estudante();
  @override
  int aplicar(int multa) => multa ~/ 2;
}

class Desconto implements Politica {
  const Desconto(this.centavos);
  final int centavos;
  @override
  int aplicar(int multa) => multa > centavos ? multa - centavos : 0;
}

int cobrar(int multa, List<Politica> politicas) =>
    politicas.fold(multa, (valor, politica) => politica.aplicar(valor));

void main() {
  print(cobrar(1000, const [Estudante()]));
  print(cobrar(1000, const [Estudante(), Desconto(200)])); // campanha nova, nada reescrito
}
```

```text
500
300
```

**Mas cuidado com o contrário.** O Dart tem classes `sealed`, em que o `switch` é uma vantagem: ao criar um caso novo, o compilador aponta **todos** os lugares que precisam responder. Como escolher:

| O que cresce | Use |
| --- | --- |
| Os **tipos**: mais uma política, mais uma forma de pagamento | Interface, com uma classe por tipo |
| As **operações** sobre tipos fixos: situação do livro, resultado de uma tarefa | `sealed` com `switch` |

## L: cumprir o prometido

*Liskov substitution*. Quem recebe o pai precisa poder receber o filho sem saber. Este quebra a promessa:

```dart
class Estante {
  final livros = <String>[];
  void guardar(String livro) => livros.add(livro);
}

class EstanteDeExposicao extends Estante {
  @override
  void guardar(String livro) => throw UnsupportedError('só para olhar');
}

void arrumar(Estante estante) => estante.guardar('Vidas Secas');

void main() => arrumar(EstanteDeExposicao());
```

```text
Unhandled exception:
Unsupported operation: só para olhar
...
```

O tipo dizia que dava para guardar. O próprio Dart tem um caso famoso: `List.unmodifiable` devolve uma `List`, e o `add` dela lança erro. Quem recebe não tem como saber pelo tipo.

A saída é **não prometer**. Quem só lê recebe algo que só se lê:

```dart
abstract interface class LivrosParaVer {
  Iterable<String> get livros; // Iterable não tem add
}

class Exposicao implements LivrosParaVer {
  @override
  final livros = const ['Vidas Secas', 'Dom Casmurro'];
}

class Estante implements LivrosParaVer {
  final _livros = <String>[];
  @override
  Iterable<String> get livros => _livros;
  void guardar(String livro) => _livros.add(livro);
}

int contar(LivrosParaVer lugar) => lugar.livros.length;

void main() => print(contar(Exposicao()) + contar(Estante()..guardar('Iracema')));
```

```text
3
```

Os modificadores de classe do Dart ajudam a dizer a intenção. `interface class` pode ser implementada, mas não estendida de fora. `final class` não aceita nem uma coisa nem outra. `base class` obriga quem herda a manter a implementação. Uma classe que não foi pensada para ter filhos fica melhor como `final`.

## I: pedir só o que usa

*Interface segregation*. A tela de busca precisa de **um** método. O repositório tem oito:

```dart
abstract interface class Busca {
  Future<List<String>> procurar(String texto);
}

abstract interface class Cadastro {
  Future<void> incluir(String livro);
  Future<void> remover(String livro);
}

class Acervo implements Busca, Cadastro {
  final _livros = ['Vidas Secas', 'Grande Sertão'];

  @override
  Future<List<String>> procurar(String texto) async =>
      _livros.where((l) => l.toLowerCase().contains(texto.toLowerCase())).toList();
  @override
  Future<void> incluir(String livro) async => _livros.add(livro);
  @override
  Future<void> remover(String livro) async => _livros.remove(livro);
}
```

```dart
class ControladorDaBusca {
  ControladorDaBusca(this._busca);
  final Busca _busca; // e não Acervo

  Future<String> texto(String procurado) async {
    final achados = await _busca.procurar(procurado);
    return achados.isEmpty ? 'Nada encontrado' : achados.join(', ');
  }
}

class NadaAchado implements Busca {
  @override
  Future<List<String>> procurar(String texto) async => const [];
}

Future<void> main() async {
  print(await ControladorDaBusca(Acervo()).texto('sertão'));
  print(await ControladorDaBusca(NadaAchado()).texto('sertão'));
}
```

```text
Grande Sertão
Nada encontrado
```

Um objeto só atende os dois pedidos. O ganho está no teste, em que o falso tem **um** método, e na leitura: pelo construtor, dá para ver que a busca não apaga nada.

Para uma função só, nem interface é preciso. Um parâmetro `Future<List<String>> Function(String)` resolve.

## D: depender do pedido

*Dependency inversion*. No exemplo acima, o controlador depende de `Busca`, e não do banco. Ele diz **do que precisa**, e alguém entrega. Tem artigo próprio: [a regra da dependência](/conceitos/a-regra-da-dependencia-no-flutter).

## Como usar sem exagerar

Os cinco respondem a perguntas. Se ninguém fez a pergunta, não responda:

| Incômodo | Letra |
| --- | --- |
| Duas pessoas brigam no mesmo arquivo por motivos diferentes | S |
| Toda novidade mexe em um `switch` antigo e quebra outro caso | O |
| Há um `if (x is TipoTal)` espalhado para evitar um erro | L |
| O falso do teste tem dez métodos com `throw` | I |
| Não dá para testar sem rede | D |

Uma interface com uma implementação só, que nunca terá outra e não atrapalha teste nenhum, é uma linha a mais para ler. Espere o **segundo** caso aparecer. Com dois exemplos na mão, a divisão certa costuma ser óbvia, e com um só ela é palpite.

> [!sim] Deixar o Dart ajudar
>
> `final` por padrão, `sealed` para resultados, funções soltas para contas, `Iterable` para quem só lê. Metade de SOLID em Dart é escolher o tipo que promete menos.

> [!nao] `AbstractBaseManagerImpl`
>
> Cinco arquivos, uma fábrica e uma interface para somar a multa. O código segue as cinco letras, e ninguém acha a conta.

> [!atencao] Herdar é o acoplamento mais forte
>
> O filho depende de cada detalhe do pai. Em Flutter, prefira **compor**: um widget que recebe outro no `child`, uma classe que recebe outra no construtor. O próprio Flutter foi montado assim.
