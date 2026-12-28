> [!definicao]
>
> Quando as respostas possíveis são conhecidas, **mostre-as**. São os controles de **escolha**: chave, caixa de marcar, botões redondos, lista que se abre, calendário. Cada um diz, pela forma, se é para escolher **um**, **vários** ou **ligar e desligar**.

> [!analogia] A prova de múltipla escolha
>
> Na questão aberta, uma pessoa escreve “segunda”, outra “2ª-feira” e outra “seg.”. O professor corrige três vezes. Na de **múltipla escolha**, todas marcam a letra B. É mais rápido responder, e não há como errar a grafia. Mas uma questão com duzentas alternativas seria pior do que a aberta.

```animacao
multipla-escolha-fl
```

## Qual controle?

| A pergunta | O controle |
| --- | --- |
| Ligar ou desligar, com efeito na hora | `Switch` |
| Marcar vários, ou aceitar algo antes de enviar | `Checkbox` |
| Um entre dois a cinco | `RadioGroup` com `Radio`, ou `SegmentedButton` |
| Um entre seis a trinta | `DropdownMenu` |
| Um entre centenas | Campo de busca com sugestões: `Autocomplete` |
| Uma data | `showDatePicker` |
| Um valor em uma faixa, sem precisão | `Slider` |

## Um entre poucos

```dart retirada.dart
import 'package:material_ui/material_ui.dart';

enum Retirada { balcao, armario, entrega }

class EscolhaDeRetirada extends StatelessWidget {
  const EscolhaDeRetirada({super.key, required this.valor, required this.aoMudar});

  final Retirada? valor;
  final ValueChanged<Retirada?> aoMudar;

  @override
  Widget build(BuildContext context) {
    return RadioGroup<Retirada>(
      groupValue: valor,
      onChanged: aoMudar,
      child: const Column(
        children: [
          RadioListTile(value: Retirada.balcao, title: Text('No balcão')),
          RadioListTile(value: Retirada.armario, title: Text('No armário')),
          RadioListTile(value: Retirada.entrega, title: Text('Em casa')),
        ],
      ),
    );
  }
}
```

O **`RadioGroup`** guarda qual está marcado. Antes do Flutter 3.35, cada `Radio` repetia `groupValue` e `onChanged`. Você ainda verá isso em tutoriais, e hoje está obsoleto. Com o grupo, as setas do teclado também andam entre as opções.

Prefira as versões **`...ListTile`**: tocar no **texto** também marca. A bolinha sozinha é um alvo pequeno.

## Uma entre muitas

```dart
import 'package:material_ui/material_ui.dart';

const bairros = ['Centro', 'Vila Nova', 'Jardim das Flores'];

final campo = DropdownMenuFormField<String>(
  label: const Text('Bairro'),
  enableFilter: true,
  dropdownMenuEntries: [
    for (final b in bairros) DropdownMenuEntry(value: b, label: b),
  ],
  validator: (valor) => valor == null ? 'Escolha o bairro' : null,
);
```

A versão **`FormField`** entra no [`Form`](/conceitos/formularios-e-validacao-no-flutter) e é validada com o resto. Com `enableFilter`, digitar reduz a lista. O `DropdownButton`, mais antigo, continua existindo, sem busca.

## Uma data

```dart data.dart
import 'package:material_ui/material_ui.dart';

Future<DateTime?> escolherRetirada(BuildContext context, DateTime hoje) {
  return showDatePicker(
    context: context,
    initialDate: hoje,
    firstDate: hoje,
    lastDate: hoje.add(const Duration(days: 30)),
    selectableDayPredicate: (dia) => dia.weekday != DateTime.sunday || dia == hoje,
    helpText: 'Quando você vem buscar?',
  );
}
```

- **`firstDate`** e **`lastDate`** impedem datas impossíveis antes de qualquer validação.
- **`selectableDayPredicate`** apaga dias: aqui, os domingos. A data inicial precisa ser permitida por ela, ou o calendário nem abre.
- A resposta é `null` se a pessoa cancelar.

O calendário sai em **inglês** até você dizer ao aplicativo que línguas ele fala:

```dart app.dart
import 'package:material_ui/material_ui.dart';

class SebinhoApp extends StatelessWidget {
  const SebinhoApp({super.key, required this.home});

  final Widget home;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      supportedLocales: const [Locale('pt', 'BR')],
      home: home,
    );
  }
}
```

```text
Sem idioma: Mon, Dec 28 | December 2026 | Cancel
Em português: seg., 28 de dez. | dezembro de 2026 | Cancelar
Escolheu o dia 30: 2026-12-30 00:00:00.000
```

Para mostrar a data escolhida à pessoa, formate com o `intl`, visto em [datas, moedas e direção do texto](/conceitos/datas-moedas-e-direcao-do-texto-no-flutter). Para o horário, `showTimePicker`.

## Um arquivo

```bash
flutter pub add file_selector
```

```dart
import 'package:file_selector/file_selector.dart';

Future<String?> escolherComprovante() async {
  const tipos = XTypeGroup(
    label: 'Imagens e PDF',
    extensions: ['jpg', 'png', 'pdf'],
    mimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    uniformTypeIdentifiers: ['public.jpeg', 'public.png', 'com.adobe.pdf'],
  );
  final arquivo = await openFile(acceptedTypeGroups: [tipos]);
  return arquivo?.name;
}
```

Quem abre é a janela **do sistema**. Por isso não é preciso pedir permissão para ler tudo: o aplicativo recebe só o arquivo que a pessoa escolheu. Cada sistema olha um dos três campos de tipo, então preencha os três.

Confira o **tamanho** antes de enviar, com `await arquivo.length()`. Para fotos, há um caminho melhor em [câmera e galeria](/conceitos/camera-e-galeria-no-flutter).

> [!sim] Já venha com a resposta provável
>
> Se nove em dez retiram no balcão, comece com ele marcado. Em decisões que custam dinheiro ou dados pessoais, ao contrário: deixe em branco.

> [!nao] Data de nascimento no calendário
>
> Voltar quarenta anos, mês a mês, é um castigo. Use três campos, ou `initialEntryMode: DatePickerEntryMode.input`, que abre com a data digitada.

> [!atencao] Chave ou caixa?
>
> A **chave** vale na hora, como a luz. A **caixa** só vale quando se toca em “Salvar”. Chave dentro de formulário com botão de enviar deixa a dúvida: já mudou, ou ainda não?
