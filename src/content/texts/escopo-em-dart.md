> [!definicao]
>
> **Escopo** é o **pedaço do código em que um nome existe**. No Dart, ele é marcado pelas **chaves** `{ }`. O que nasce dentro delas só é conhecido ali dentro.

> [!analogia] Voz no quarto, na casa e na rua
>
> No **quarto**, o que você diz só o quarto ouve. Um chamado na **sala** chega à casa toda. E o carro de som da **rua** entra em todas as casas. De dentro do quarto, você ouve a sala e a rua. Da rua, ninguém ouve o seu quarto.

```animacao
voz-no-quarto-fl
```

## Rua, casa e quarto

```dart main.dart
const prazo = 14;

void emprestar(String titulo) {
  final recibo = 'Recibo de $titulo';

  if (titulo.isNotEmpty) {
    final linha = '$recibo, $prazo dias';
    print(linha);
  }
}

void main() => emprestar('Iracema');
```

```text
Recibo de Iracema, 14 dias
```

- `prazo` está fora de tudo: é a **rua**. Todo o arquivo conhece.
- `recibo` e `titulo` são da função: a **casa**.
- `linha` só existe dentro do `if`: o **quarto**.

A linha de dentro usou os três. Agora, o contrário:

```dart main.dart
void main() {
  const titulo = 'Iracema';
  if (titulo.isNotEmpty) {
    final linha = 'Recibo de $titulo';
    print(linha);
  }
  print(linha);
}
```

```text
error - main.dart:7:9 - Undefined name 'linha'. Try correcting the name to one that is defined, or defining the name. - undefined_identifier
```

*Undefined name* quer dizer “não conheço esse nome **aqui**”. Antes de procurar erro de digitação, conte as chaves.

O conserto é criar a variável **do lado de fora**. Se ela depende do `if`, crie sem valor e preencha em todos os caminhos:

```dart main.dart
void cobrar(bool socio) {
  final String mensagem;
  if (socio) {
    mensagem = 'Sem multa';
  } else {
    mensagem = 'Com multa';
  }
  print(mensagem);
}

void main() => cobrar(true);
```

```text
Sem multa
```

O Dart confere que todos os caminhos preenchem, e por isso o `final` sem valor é aceito.

## Dois nomes iguais

Se alguém no quarto se chama Bia, gritar “Bia” ali chama **a do quarto**, e não a da rua. No código, o nome mais **próximo** esconde o de fora. O termo é *shadowing*, “fazer sombra”:

```dart main.dart
const prazo = 14;

void main() {
  print(prazo);
  emprestarRaro();
}

void emprestarRaro() {
  const prazo = 3;
  print(prazo);
}
```

```text
14
3
```

O `prazo` de fora continua 14. Foi só encoberto. É permitido, e confunde: prefira outro nome, como `prazoRaro`.

Uma armadilha vizinha é usar o nome de fora **antes** de criar o de dentro, na mesma função:

```dart main.dart
const prazo = 14;

void main() {
  print(prazo);
  const prazo = 3;
}
```

```text
error - main.dart:4:9 - Local variable 'prazo' can't be referenced before it is declared. Try moving the declaration to before the first use, or renaming the local variable so that it doesn't hide a name from an enclosing scope. - referenced_before_declaration
```

O `prazo` de dentro vale para o bloco **inteiro**, até para as linhas acima dele. Ali, ele ainda não foi criado.

## Escopo na tela do Flutter

| Onde você cria | Quem enxerga | Quanto dura |
| --- | --- | --- |
| Dentro do `build` | Só aquele desenho | Nasce de novo a cada desenho |
| Campo do `State` | A classe da tela | Enquanto a tela existir |
| Fora de tudo, no arquivo | O arquivo, e quem o importar | Até o aplicativo fechar |

A primeira linha explica um susto comum: um contador criado **dentro** do `build` volta a zero a cada toque.

> [!sim] O menor alcance que funciona
>
> Crie a variável perto de onde ela é usada. Quem lê tem menos nomes na cabeça, e um valor errado tem menos culpados.

> [!nao] Variável global que muda
>
> `var usuarioAtual` fora de tudo pode ser trocada por qualquer arquivo, a qualquer hora, e a tela não fica sabendo. Constantes globais, sim. Estado que muda tem [lugar próprio](/conceitos/estado-da-tela-e-estado-do-aplicativo-no-flutter).

> [!atencao] O sublinhado muda o alcance do arquivo
>
> Um nome fora de tudo é visível para quem importar o arquivo, a não ser que comece com `_`. Veja [bibliotecas, imports e visibilidade](/conceitos/bibliotecas-imports-e-visibilidade-em-dart).
