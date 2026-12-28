> [!definicao]
>
> Um **formatador** (`TextInputFormatter`) é uma função que fica entre o teclado e o campo. Ela recebe o texto como **ia ficar** e devolve como **vai ficar**. Serve para **filtrar** (“só números”) e para pôr **máscara**: `11987654321` vira `(11) 98765-4321`.

> [!analogia] A caixa de ovos
>
> Os ovos chegam soltos. A **caixa** tem os lugares marcados, e cada ovo cai no seu: seis de um lado, seis do outro, com a divisória no meio. Uma laranja não entra. E ninguém come a caixa: na hora de cozinhar, você tira os **ovos**. A máscara é a caixa. O que vai para o servidor são os números, sem parênteses nem traço.

```animacao
caixa-de-ovos-fl
```

## Filtrar

```dart
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

final exemplares = TextField(
  keyboardType: TextInputType.number,
  inputFormatters: [
    FilteringTextInputFormatter.digitsOnly,
    LengthLimitingTextInputFormatter(3),
  ],
  decoration: const InputDecoration(labelText: 'Quantos exemplares?'),
);
```

O `keyboardType` só escolhe o **teclado**. Quem recusa a letra colada é o filtro. A lista roda **em ordem**: primeiro sobram os algarismos, depois o limite de três.

Para outros filtros, use uma [expressão regular](/conceitos/expressoes-regulares-em-dart): `FilteringTextInputFormatter.allow(RegExp('[A-Z0-9]'))`.

## Uma máscara escrita à mão

O telefone brasileiro tem dez ou onze algarismos. A regra separa o que é **dado** do que é **enfeite**:

```dart telefone.dart
import 'package:flutter/services.dart';

String soNumeros(String texto) => texto.replaceAll(RegExp('[^0-9]'), '');

String comoTelefone(String numeros) {
  final n = numeros.length > 11 ? numeros.substring(0, 11) : numeros;
  if (n.length <= 2) return n;
  if (n.length <= 6) return '(${n.substring(0, 2)}) ${n.substring(2)}';
  final corte = n.length == 11 ? 7 : 6;
  return '(${n.substring(0, 2)}) ${n.substring(2, corte)}-${n.substring(corte)}';
}

class MascaraDeTelefone extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue antes, TextEditingValue depois) {
    var numeros = soNumeros(depois.text);
    if (numeros.length > 11 && numeros.startsWith('55')) {
      numeros = numeros.substring(2);
    }
    final texto = comoTelefone(numeros);
    return TextEditingValue(
      text: texto,
      selection: TextSelection.collapsed(offset: texto.length),
    );
  }
}
```

```text
'11'                 -> '11'
'11987'              -> '(11) 987'
'1132654321'         -> '(11) 3265-4321'
'11987654321'        -> '(11) 98765-4321'
'+55 11 98765-4321'  -> '(11) 98765-4321'
'liga pra mim'       -> ''
```

O penúltimo caso é o que separa uma máscara boa de uma que irrita. A pessoa **cola** o número dos contatos, com o `+55`. Sem tratar, os primeiros algarismos ocupariam o lugar do DDD, e o fim seria cortado.

Para enviar, `soNumeros(controlador.text)`. E, se o **código** preencher o campo, use `comoTelefone(...)` antes: texto posto pelo controlador não passa pelos formatadores.

Esta versão põe o cursor sempre no fim. Basta para quem digita direto. Quem corrige um algarismo no meio é levado ao fim do campo: se isso incomodar, use um pacote.

## Pronto, em pacote

O **`mask_text_input_formatter`** recebe o desenho:

```dart
import 'package:mask_text_input_formatter/mask_text_input_formatter.dart';

final cpf = MaskTextInputFormatter(
  mask: '###.###.###-##',
  filter: {'#': RegExp('[0-9]')},
);

String cpfLimpo() => cpf.getUnmaskedText();
```

Ele cuida do cursor. Não cuida do `+55` colado: no nosso teste, `+55 11 98765-4321` virou `(55) 11987-6543`. O pacote não recebe versão desde 2024. Continua funcionando com o Flutter atual, mas confira antes de depender dele.

## Dinheiro

O costume nos aplicativos de banco é digitar **da direita para a esquerda**: 1, 12, 123 viram 0,01, 0,12, 1,23. É simples, porque o texto inteiro é um número de **centavos**:

```dart dinheiro.dart
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';

final _reais = NumberFormat.currency(locale: 'pt_BR', symbol: r'R$');

int centavosDe(String texto) =>
    int.tryParse(texto.replaceAll(RegExp('[^0-9]'), '')) ?? 0;

class MascaraDeReais extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue antes, TextEditingValue depois) {
    final texto = _reais.format(centavosDe(depois.text) / 100);
    return TextEditingValue(
      text: texto,
      selection: TextSelection.collapsed(offset: texto.length),
    );
  }
}
```

```text
1          -> R$ 0,01  (guardar: 1)
1250       -> R$ 12,50  (guardar: 1250)
123456789  -> R$ 1.234.567,89  (guardar: 123456789)
```

Guarde os **centavos**, um inteiro. O porquê está em [números, dinheiro e datas](/conceitos/numeros-dinheiro-e-datas-em-dart).

## Máscara não é validação

`111.111.111-11` tem a máscara perfeita e não é um CPF. A máscara arruma o **formato**. Quem diz se o valor **existe** é o [validador](/conceitos/formularios-e-validacao-no-flutter), com a conta dos dois últimos algarismos, e, no fim, o servidor.

> [!sim] Mostre o formato no texto de ajuda
>
> `helperText: 'Com DDD'`. A pessoa entende antes de errar, e o leitor de tela lê.

> [!nao] Máscara em nome, endereço ou telefone do mundo todo
>
> O telefone de outro país não tem este desenho. Se há gente de fora, aceite livre e confira no servidor.

> [!atencao] Limite de letras com emoji
>
> `LengthLimitingTextInputFormatter` conta letras como a pessoa as vê, e não pedaços internos: um emoji de família vale 1. O banco de dados pode contar de outro jeito, e recusar um texto que cabia no campo. Combine a regra com quem cuida do servidor.
