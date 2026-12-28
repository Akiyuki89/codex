> [!definicao]
>
> Cada lugar escreve datas, números e dinheiro de um jeito. `03/04` é três de abril no Brasil e quatro de março nos Estados Unidos. Alguns idiomas, como o árabe e o hebraico, são escritos da **direita para a esquerda**, e a tela inteira se espelha. O pacote **`intl`** cuida dos formatos, e o Flutter cuida da direção.

> [!analogia] O viajante na fronteira
>
> Quem cruza uma fronteira para no posto e faz duas coisas: **troca a moeda** e **acerta o relógio**. A carteira guarda o mesmo valor, em outras notas. O encontro marcado continua no mesmo instante, com outro número no mostrador. E do lado de lá, talvez se dirija pela **outra mão** da rua. O viajante é o mesmo. Muda como as coisas aparecem.

```animacao
posto-da-fronteira-fl
```

## Números e dinheiro

```dart dinheiro.dart
import 'package:intl/intl.dart';

/// O preço em centavos e a moeda andam juntos. O idioma é de quem lê.
String preco(int centavos, {required String moeda, required String idioma}) =>
    NumberFormat.simpleCurrency(
      locale: idioma,
      name: moeda,
    ).format(centavos / 100);
```

```dart
print(NumberFormat.decimalPattern('pt_BR').format(1234567.8));
print(NumberFormat.decimalPattern('en_US').format(1234567.8));
print(NumberFormat.decimalPattern('de_CH').format(1234567.8));
print(preco(123490, moeda: 'BRL', idioma: 'pt_BR'));
print(preco(123490, moeda: 'BRL', idioma: 'en_US'));
print(preco(123490, moeda: 'EUR', idioma: 'pt_BR'));
print(preco(123490, moeda: 'JPY', idioma: 'pt_BR'));
```

```text
1.234.567,8
1,234,567.8
1'234'567.8
R$ 1.234,90
R$1,234.90
€ 1.234,90
¥ 1.235
```

- O **idioma** decide a vírgula, o ponto e o lugar do símbolo.
- A **moeda** é do preço. Um livro de R$ 50 não vira US$ 50 porque o celular está em inglês. Trocar de moeda é **conversão**, com cotação, e não formato.
- A última linha está **errada**. O iene não tem centavos: 123.490 já são ienes, e dividir por cem encolheu o preço. Quem trabalha com várias moedas guarda também **quantas casas** cada uma tem.

O espaço entre `R$` e o número é especial: ele não deixa o valor quebrar em duas linhas. Em testes, comparar com um espaço comum falha.

## Datas

Os nomes dos meses precisam ser carregados uma vez. Dentro do `MaterialApp`, com os `localizationsDelegates`, isso já acontece. Fora dele, como em um teste ou no servidor:

```dart
import 'package:intl/date_symbol_data_local.dart';
import 'package:intl/intl.dart';

Future<void> main() async {
  await initializeDateFormatting();
  final dia = DateTime(2027, 4, 3, 15, 30);
  for (final idioma in ['pt_BR', 'en_US', 'ja']) {
    print('$idioma: ${DateFormat.yMd(idioma).format(dia)}'
        ' | ${DateFormat.yMMMMEEEEd(idioma).format(dia)}'
        ' | ${DateFormat.jm(idioma).format(dia)}');
  }
}
```

```text
pt_BR: 03/04/2027 | sábado, 3 de abril de 2027 | 15:30
en_US: 4/3/2027 | Saturday, April 3, 2027 | 3:30 PM
ja: 2027/4/3 | 2027年4月3日土曜日 | 15:30
```

Os nomes `yMd`, `yMMMMEEEEd` e `jm` são **esqueletos**: dizem o que mostrar, e não em que ordem. Escrever `DateFormat('dd/MM/yyyy')` fixa a ordem brasileira para o mundo inteiro. Use o molde escrito só para conversar com máquinas.

Sem o `initializeDateFormatting`, o erro é este:

```text
LocaleDataException: Locale data has not been initialized, call initializeDateFormatting(<locale>).
```

## Um instante ou um dia?

As duas coisas usam `DateTime`, e misturá-las causa o bug mais comum de todos: a data que aparece **um dia antes**.

| | Instante | Dia do calendário |
| --- | --- | --- |
| Exemplo | "Reservado às 15h30" | "Nasceu em 3 de abril" |
| Depende do fuso? | Sim | Não |
| Guardar como | UTC, com o `Z` no fim | `2027-04-03`, sem hora |
| Mostrar | `toLocal()` e depois formatar | Direto, sem converter |

**UTC** é o horário de referência do mundo. O bug acontece assim:

```dart
// O servidor mandou o prazo como se fosse um instante.
final prazo = DateTime.parse('2027-04-03T00:00:00Z');
print(prazo.toLocal());

// Um dia é um dia: monte a data sem fuso.
final [ano, mes, dia] = '2027-04-03'.split('-').map(int.parse).toList();
print(DateTime(ano, mes, dia));
```

```text
2027-04-02 21:00:00.000
2027-04-03 00:00:00.000
```

Meia-noite em UTC ainda é **21 horas do dia anterior** em São Paulo. O leitor vê "devolver até 2 de abril", devolve certo, e o sistema acha que sobrou um dia.

> [!nao] Somar 24 horas para chegar em amanhã
>
> Nos países com horário de verão, um dia do ano tem 23 horas e outro tem 25. `DateTime(d.year, d.month, d.day + 1)` acerta sempre, inclusive na virada do mês.

## Da direita para a esquerda

Com um idioma como o árabe, o Flutter inverte quase tudo sozinho: a `Row` começa pela direita, a `AppBar` põe o botão de voltar do outro lado. O que **não** se inverte é o que você escreveu com `left` e `right`:

```dart cartao.dart
import 'package:material_ui/material_ui.dart';

class CartaoFixo extends StatelessWidget {
  const CartaoFixo({super.key});

  @override
  Widget build(BuildContext context) => const Padding(
    padding: EdgeInsets.only(left: 40),
    child: Align(
      alignment: Alignment.centerLeft,
      child: Text('Livro', key: Key('texto')),
    ),
  );
}

class CartaoQueVira extends StatelessWidget {
  const CartaoQueVira({super.key});

  @override
  Widget build(BuildContext context) => const Padding(
    padding: EdgeInsetsDirectional.only(start: 40),
    child: Align(
      alignment: AlignmentDirectional.centerStart,
      child: Text('Livro', key: Key('texto')),
    ),
  );
}
```

Em uma tela de 400 de largura, medimos a que distância da borda de **início da leitura** o texto ficou:

```text
left e right, português: 40
left e right, árabe    : 290
start e end , português: 40
start e end , árabe    : 40
```

Com `left`, o texto em árabe foi parar no **fim** da linha. Com `start`, a distância é a mesma nos dois.

| Em vez de | Escreva |
| --- | --- |
| `EdgeInsets.only(left: …)` | `EdgeInsetsDirectional.only(start: …)` |
| `Alignment.centerLeft` | `AlignmentDirectional.centerStart` |
| `Positioned(left: …)` | `PositionedDirectional(start: …)` |
| `BorderRadius.only(topLeft: …)` | `BorderRadiusDirectional.only(topStart: …)` |
| `TextAlign.left` | `TextAlign.start` |

Em português, o resultado é idêntico. Escrever assim desde o primeiro dia não custa nada.

## O que espelhar

- **Espelha**: seta de voltar, lista com recuo, barra de progresso, ícone de "enviar".
- **Não espelha**: relógio, botão de tocar música, número de telefone, gráfico com o tempo no eixo, logotipo.

Os ícones do Material que têm direção já viram sozinhos, como `Icons.arrow_back`. Uma figura sua vira com `Image.asset(..., matchTextDirection: true)`.

Texto misturado, como um título em português no meio de uma frase em árabe, pode embaralhar a pontuação. A classe `Bidi`, do `intl`, tem funções que marcam onde cada direção começa e termina.

## Ver sem trocar o celular

```dart
import 'package:material_ui/material_ui.dart';

import 'cartao.dart';

void main() => runApp(
  MaterialApp(
    builder: (context, tela) =>
        Directionality(textDirection: TextDirection.rtl, child: tela!),
    home: const CartaoQueVira(),
  ),
);
```

Percorra as telas principais uma vez assim. O que ficou do lado errado salta aos olhos, mesmo para quem não lê árabe.

> [!atencao] Peça ao sistema, e não à pessoa
>
> Se o relógio é de 24 horas, quem sabe é o celular: `MediaQuery.alwaysUse24HourFormatOf(context)`. E o `TimeOfDay.format(context)` já leva isso em conta. Um ajuste a menos para manter.
