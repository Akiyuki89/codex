> [!definicao]
>
> **Herança** diz “**é um** tipo de”. **Composição** diz “**tem um**”. Compor é guardar outras peças em campos e pedir a cada uma o que ela sabe fazer.

> [!analogia] O aparelho três em um
>
> Impressora, copiadora e scanner em um corpo só. Prático, até o rolo de papel quebrar e **os três** irem para o conserto. Com aparelhos separados, você troca a impressora no sábado e continua digitalizando. Ocupam mais mesa, e cada um vive a sua vida.

```animacao
tres-em-um-fl
```

## Quando herdar atrapalha

Uma lista de reservas que não aceita repetidos. Parece natural herdar de algo que já guarda itens:

```dart main.dart
class Guardador {
  final itens = <String>[];
  void guardar(String item) => itens.add(item);
  void guardarTodos(List<String> novos) => novos.forEach(guardar);
  void embaralhar() => itens.shuffle();
}

class FilaDeReservas extends Guardador {
  @override
  void guardar(String item) {
    if (!itens.contains(item)) super.guardar(item);
  }
}

void main() {
  final fila = FilaDeReservas()
    ..guardar('Bia')
    ..guardar('Bia');
  print(fila.itens);

  fila.itens.add('Bia');
  print(fila.itens);
}
```

```text
[Bia]
[Bia, Bia]
```

O `guardar` protege, e a porta dos fundos, `itens`, ficou aberta. E a fila ganhou de herança um `embaralhar`, que em uma fila é um absurdo. Quem herda **leva tudo**.

Há um perigo escondido. `guardarTodos` hoje chama `guardar`, e por isso respeita a regra. Se amanhã o autor do `Guardador` trocar por `itens.addAll(novos)`, a sua proteção some, **sem você ter mexido em nada**.

## A fila tem uma lista

```dart main.dart
class FilaDeReservas {
  final _nomes = <String>[];

  int get tamanho => _nomes.length;

  bool entrar(String nome) {
    if (_nomes.contains(nome)) return false;
    _nomes.add(nome);
    return true;
  }

  String? chamarProximo() => _nomes.isEmpty ? null : _nomes.removeAt(0);
}

void main() {
  final fila = FilaDeReservas();
  print(fila.entrar('Bia'));
  print(fila.entrar('Bia'));
  print(fila.chamarProximo());
  print(fila.chamarProximo());
}
```

```text
true
false
Bia
null
```

Só existem as ações que fazem sentido, com nomes de fila. Trocar a lista por uma `Queue` amanhã não muda nada para quem usa.

## Peças que se trocam

```dart main.dart
typedef RegraDeMulta = int Function(int dias);

int semMulta(int dias) => 0;
int porDia(int dias) => dias * 75;

class Balcao({required final RegraDeMulta multa, required final void Function(String) avisar}) {
  void devolver(String leitor, int diasDeAtraso) {
    final valor = multa(diasDeAtraso);
    avisar(valor == 0 ? '$leitor: tudo certo' : '$leitor: deve $valor centavos');
  }
}

void main() {
  Balcao(multa: porDia, avisar: print).devolver('Bia', 4);
  Balcao(multa: semMulta, avisar: print).devolver('Bia', 4);
}
```

```text
Bia: deve 300 centavos
Bia: tudo certo
```

O balcão **tem** uma regra de multa e um jeito de avisar. Com herança, cada combinação pediria uma classe: com multa e e-mail, sem multa e e-mail, com multa e mensagem... Com peças, você combina.

Quando a peça tem mais de uma ação, ela costuma ser uma [interface](/conceitos/heranca-interfaces-e-mixins-em-dart), e não uma função.

## O Flutter é feito disso

Um botão com margem e fundo não é uma classe que herda de botão. É uma peça **dentro** de outra: `Padding` com um `ColoredBox`, com um botão. Você quase nunca herda de um widget pronto. Você o **embrulha**. Mais em [composição de widgets](/conceitos/composicao-de-widgets-no-flutter).

| Pergunta | Herança | Composição |
| --- | --- | --- |
| Relação | É um tipo de | Tem, usa |
| O que vem junto | Tudo | Só o que você expõe |
| Trocar em um teste | Trabalhoso | Entregue outra peça |
| Trocar com o programa rodando | Não dá | Dá |
| Escrever | Menos linhas | Algumas a mais, repassando chamadas |

> [!sim] Leia a frase em voz alta
>
> “Uma revista **é um** item do acervo”: herdar faz sentido. “Uma fila **é uma** lista que embaralha”: não. Na dúvida, componha.

> [!nao] Classe-mãe TelaBase
>
> Uma `TelaBase` com carregamento, erro, menu e registro de uso prende todas as telas a ela. Uma mudança para uma quebra vinte. Faça peças pequenas, e cada tela usa as que quiser.

> [!atencao] Herança não é pecado
>
> `extends StatelessWidget` é herança, e está certo: a classe foi **feita** para isso, é pequena, e a relação é verdadeira. O problema é herdar de quem não foi preparado, só para poupar digitação.
