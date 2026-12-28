> [!definicao]
>
> Há números para **medir**, como peso e nota, e números para **contar**, como centavos e livros. O `double` mede com aproximação. O `int` conta com exatidão. Para o tempo, **`DateTime`** marca um instante, e **`Duration`** é a distância entre dois.

> [!analogia] A balança e a roleta
>
> A balança da feira diz 1,2 kg. Pode ser 1,198, e tudo bem: medir tem folga. A **roleta** do ônibus é outra história. Passaram 41 pessoas, e não 40,9999. Dinheiro é roleta, e o `double` é balança.

```animacao
balanca-e-roleta-fl
```

## O centavo fantasma

```dart main.dart
void main() {
  print(0.1 + 0.2);
  print(19.90 * 3);
  print((4.35 * 100).toInt());
}
```

```text
0.30000000000000004
59.699999999999996
434
```

O computador escreve frações em base dois, e 0,1 não cabe ali com exatidão, como 1/3 não cabe em decimal. A última linha é a pior: R$ 4,35 viraram **434** centavos. Não é defeito do Dart. Toda linguagem com esse tipo de número faz igual.

## Conte centavos

Guarde o dinheiro como **`int`**, em centavos. Só escreva com vírgula na hora de mostrar:

```dart main.dart
import 'package:intl/intl.dart';

final _reais = NumberFormat.currency(locale: 'pt_BR', symbol: r'R$');

String emReais(int centavos) => _reais.format(centavos / 100);

void main() {
  const multaPorDia = 75;
  final total = multaPorDia * 3;

  print(emReais(total));
  print(emReais(123450));
}
```

```text
R$ 2,25
R$ 1.234,50
```

O **`intl`** é o pacote oficial para formatos de cada país. A divisão por 100 acontece só no último passo, para exibir, e ali a folga do `double` não aparece.

O espaço depois do `R$` é especial: impede a quebra de linha. Por isso um teste que compara com `'R$ 2,25'`, digitado com espaço comum, **falha**. Foi o que aconteceu no nosso.

## Datas

```dart main.dart
import 'package:intl/intl.dart';

void main() {
  final retirada = DateTime(2026, 12, 28);
  final devolucao = DateTime(2026, 12, 28 + 14);

  print(DateFormat('dd/MM/yyyy').format(devolucao));
  print(devolucao.isAfter(retirada));
  print(DateTime(2026, 2, 30));
}
```

```text
11/01/2027
true
2026-03-02 00:00:00.000
```

Dezembro não tem dia 42, e o `DateTime` entendeu: passou para janeiro. É um jeito prático de somar dias. O outro lado aparece na última linha: **30 de fevereiro** é aceito e vira 2 de março. Se a data veio de alguém digitando, confira se o dia e o mês continuam os mesmos.

## O dia de 25 horas

Quantos dias o livro ficou fora? O impulso é subtrair:

```dart main.dart
void main() {
  final saida = DateTime(2018, 11, 3);
  final volta = DateTime(2018, 11, 5);

  print(volta.difference(saida).inDays);
  print(saida.add(const Duration(days: 1)));
}
```

```text Em um computador com horário de São Paulo
1
2018-11-04 01:00:00.000
```

De 3 a 5 são dois dias, e a conta deu **1**. Naquela madrugada começou o horário de verão. O dia 4 teve 23 horas, e `inDays` só conta blocos completos de 24.

O Brasil não adota mais o horário de verão. Portugal, Estados Unidos e muitos outros, sim, e o seu aplicativo pode ser aberto lá. Para contar **dias de calendário**, use UTC, a hora de referência mundial, que não tem horário de verão:

```dart main.dart
int diasEntre(DateTime a, DateTime b) {
  final inicio = DateTime.utc(a.year, a.month, a.day);
  final fim = DateTime.utc(b.year, b.month, b.day);
  return fim.difference(inicio).inDays;
}

void main() {
  print(diasEntre(DateTime(2018, 11, 3), DateTime(2018, 11, 5)));
}
```

```text
2
```

| Quero | Use |
| --- | --- |
| O mesmo horário, amanhã | `DateTime(d.year, d.month, d.day + 1, d.hour)` |
| Daqui a 24 horas exatas | `d.add(const Duration(hours: 24))` |
| Dias no calendário | `diasEntre`, como acima |

> [!sim] Guarde em UTC, mostre no local
>
> Para o servidor e o banco, `data.toUtc().toIso8601String()`. Na tela, `DateTime.parse(texto).toLocal()`. Assim, quem viaja vê a hora certa.

> [!nao] DateTime.now() espalhado
>
> Uma regra que consulta o relógio sozinha não pode ser testada: o resultado muda todo dia. Receba o “hoje” como parâmetro.

> [!atencao] Arredondar também engana
>
> `1.005.toStringAsFixed(2)` dá `1.00`, e não `1.01`, porque o número guardado é um tiquinho menor que 1,005. Com centavos em `int`, a pergunta nem aparece. Só decida **você** para onde vai o centavo que sobra ao dividir uma conta por três.
