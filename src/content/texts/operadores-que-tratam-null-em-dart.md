> [!definicao]
>
> São sinais curtos que respondem à pergunta “**e se não houver valor?**”. O **`?.`** continua só se houver. O **`??`** oferece um substituto. O **`??=`** preenche o que está vazio.

> [!analogia] O jogador reserva
>
> O titular se machucou no aquecimento? O técnico não cancela o jogo: olha para o banco e chama o **reserva**. Se o titular está bem, o reserva nem levanta. O `??` é o banco. Só é chamado quando falta alguém.

```animacao
reserva-no-banco-fl
```

## Os três do dia a dia

```dart main.dart
String? apelidoDe(int leitor) => leitor == 7 ? 'Bia' : null;

void main() {
  print(apelidoDe(7)?.toUpperCase());
  print(apelidoDe(1)?.toUpperCase());

  print(apelidoDe(7) ?? 'Leitor');
  print(apelidoDe(1) ?? 'Leitor');

  var apelido = apelidoDe(1);
  apelido ??= 'Novato';
  print(apelido);
}
```

```text
BIA
null
Bia
Leitor
Novato
```

Só o leitor 7 tem apelido. Compare as linhas aos pares:

- **`?.`**: com apelido, passou para maiúsculas. Sem apelido, nem tentou, e o resultado foi `null`.
- **`??`**: com apelido, ficou o titular. Sem apelido, entrou o reserva.
- **`??=`**: a variável estava vazia, e foi preenchida. Se já houvesse valor, nada mudaria.

## Em corrente

Os dois primeiros combinam. “O bairro do leitor, se houver leitor e endereço. Senão, um traço”:

```dart main.dart
class Endereco {
  Endereco(this.bairro);
  final String bairro;
}

class Leitor {
  Leitor(this.nome, {this.endereco});
  final String nome;
  final Endereco? endereco;
}

String bairroDe(Leitor? leitor) => leitor?.endereco?.bairro ?? '-';

void main() {
  print(bairroDe(Leitor('Bia', endereco: Endereco('Centro'))));
  print(bairroDe(Leitor('Caio')));
  print(bairroDe(null));
}
```

```text
Centro
-
-
```

Quando um `?.` encontra `null`, o resto da corrente é **pulado**. Com `if`, seriam duas conferências e três `return`.

## Em listas e mapas

Um mapa guarda pares, como título e quantidade. Procurar nele sempre pode não achar, e por isso a resposta vem com `?`:

```dart main.dart
int copias(Map<String, int>? filial, String titulo) => filial?[titulo] ?? 0;

List<String> recibo(String titulo, String? observacao) => [titulo, ?observacao];

void main() {
  print(copias({'Iracema': 2}, 'Iracema'));
  print(copias({'Iracema': 2}, 'Helena'));
  print(copias(null, 'Iracema'));

  print(recibo('Iracema', 'capa solta'));
  print(recibo('Helena', null));
}
```

```text
2
0
0
[Iracema, capa solta]
[Helena]
```

O **`?`** antes de um item, dentro da lista, quer dizer “só entra se existir”. Chegou no Dart 3.8 e poupa um `if`.

## Resumo

| Sinal | Leia como | Se for `null` |
| --- | --- | --- |
| `a?.b` | se houver `a`, pegue `b` | Dá `null` |
| `a ?? b` | `a`, ou então `b` | Dá `b` |
| `a ??= b` | se `a` está vazio, guarde `b` | Preenche |
| `a?[i]` | se houver `a`, pegue o item `i` | Dá `null` |
| `[?a]` | ponha `a` na lista, se houver | Fica de fora |
| `a!` | juro que há `a` | **Derruba o programa** |

> [!sim] Um reserva que faça sentido
>
> `?? '-'` em um bairro está certo: a tela mostra que falta. `?? 0` em um preço **esconde** o defeito e vende de graça. Pergunte-se o que a pessoa vai entender.

> [!nao] ?. em tudo, por medo
>
> `botao?.salvar()` com `botao` vazio não faz nada, e **não avisa**. A pessoa toca e nada acontece. Se o valor deveria existir, trate a falta dele.

> [!atencao] Cuidado com a soma
>
> O `??` é um dos últimos a agir. `total ?? 0 + 5` é lido como `total ?? (0 + 5)`. Se `total` é 10, o resultado é 10, e não 15. Ponha os parênteses: `(total ?? 0) + 5`.
