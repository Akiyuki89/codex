> [!definicao]
>
> **`Form`** é uma peça invisível que reúne campos. Cada **`TextFormField`** dentro dele tem um **`validator`**, a função que confere o texto. Uma chamada, **`validate()`**, roda todas elas, mostra os erros nos lugares certos e responde se está tudo bem.

> [!analogia] A checagem antes de decolar
>
> Antes de sair, o piloto percorre uma **lista**: combustível, portas, flapes. Não para no primeiro problema e volta no dia seguinte para achar o segundo. Confere **tudo** e recebe a relação completa. Cada item tem a sua regra. E a pergunta final é uma só: “pronto para decolar?”. Um “não” em qualquer linha segura o avião no chão.

```animacao
checagem-do-piloto-fl
```

## O formulário de cadastro

As regras vêm primeiro, fora de qualquer tela:

```dart regras.dart
String? validarNome(String? texto) {
  if (texto == null || texto.trim().isEmpty) return 'Escreva o seu nome';
  return null;
}

String? validarEmail(String? texto) {
  final limpo = (texto ?? '').trim();
  if (limpo.isEmpty) return 'Escreva o seu e-mail';
  if (!limpo.contains('@')) return 'Falta o @. Ex.: ana@exemplo.com';
  return null;
}
```

**`null` quer dizer “está certo”**. Qualquer texto devolvido é a mensagem de erro. São funções comuns, que um [teste de unidade](/conceitos/testes-de-unidade-e-de-widget-no-flutter) confere em milésimos.

```dart cadastro.dart
import 'package:material_ui/material_ui.dart';

import 'regras.dart';

class Cadastro extends StatefulWidget {
  const Cadastro({super.key, required this.aoEnviar});

  final void Function(String nome, String email) aoEnviar;

  @override
  State<Cadastro> createState() => _CadastroState();
}

class _CadastroState extends State<Cadastro> {
  final _form = GlobalKey<FormState>();
  String _nome = '';
  String _email = '';

  void _enviar() {
    final form = _form.currentState!;
    if (!form.validate()) return;
    form.save();
    widget.aoEnviar(_nome, _email);
  }

  @override
  Widget build(BuildContext context) {
    return Form(
      key: _form,
      autovalidateMode: AutovalidateMode.onUserInteractionIfError,
      child: Column(
        spacing: 16,
        children: [
          TextFormField(
            decoration: const InputDecoration(labelText: 'Nome'),
            validator: validarNome,
            onSaved: (texto) => _nome = texto!.trim(),
          ),
          TextFormField(
            decoration: const InputDecoration(labelText: 'E-mail'),
            keyboardType: TextInputType.emailAddress,
            validator: validarEmail,
            onSaved: (texto) => _email = texto!.trim(),
          ),
          FilledButton(onPressed: _enviar, child: const Text('Cadastrar')),
        ],
      ),
    );
  }
}
```

- A [`GlobalKey<FormState>`](/conceitos/globalkey-no-flutter) permite ao botão alcançar o formulário.
- **`validate()`** roda **todos** os validadores e devolve `true` ou `false`.
- **`save()`** chama o `onSaved` de cada campo. Só depois da validação.

```text
Digitou ana no e-mail  -> nome: certo | e-mail: certo
Tocou em Cadastrar     -> nome: Escreva o seu nome | e-mail: Falta o @. Ex.: ana@exemplo.com
Corrigiu o e-mail      -> nome: Escreva o seu nome | e-mail: certo
Pôs o nome e cadastrou -> enviado: Ana, ana@exemplo.com
```

## Quando reclamar

Reclamar cedo demais irrita: a pessoa digitou uma letra e já está errada. Tarde demais, ela não sabe se consertou. O **`autovalidateMode`** decide:

| Modo | Mostra o erro |
| --- | --- |
| `disabled` | Só no `validate()` |
| `onUserInteraction` | A partir da primeira letra |
| `onUnfocus` | Ao **sair** do campo |
| `onUserInteractionIfError` | Depois do primeiro erro, a cada correção |
| `always` | Desde a abertura. Evite |

O do exemplo é o mais gentil: silêncio até o envio, e o vermelho some assim que o campo fica certo.

## Mensagem que ajuda

| Em vez de | Escreva |
| --- | --- |
| Campo obrigatório | Escreva o seu nome |
| E-mail inválido | Falta o @. Ex.: ana@exemplo.com |
| Senha fraca | Use 8 letras ou mais |

E não seja mais rigoroso que o mundo. Nomes têm uma palavra só, apóstrofo e acento. O e-mail só se confirma **enviando uma mensagem**. Conferir o `@` e deixar passar o resto evita barrar gente de verdade.

## Dois campos que dependem um do outro

O “repita a senha” precisa ler o primeiro. Dê um controlador à senha e compare dentro do validador: `(texto) => texto == _senha.text ? null : 'As senhas estão diferentes'`.

## Campos que não são de texto

Uma caixa “li as regras”, uma nota em estrelas: envolva em **`FormField<bool>`**. O `builder` recebe o estado do campo, com `didChange` para informar o valor novo e `errorText` para mostrar o erro. Assim ele participa do mesmo `validate()`. Para listas de opções já existe o [`DropdownMenuFormField`](/conceitos/escolhas-datas-e-arquivos-no-flutter).

> [!sim] Leve a pessoa ao primeiro erro
>
> Em formulário comprido, o erro pode estar fora da tela, e o botão parece quebrado. `validateGranularly()` devolve os campos com erro: role até o primeiro com `Scrollable.ensureVisible` e o `context` dele.

> [!nao] Desligar o botão até tudo estar certo
>
> A pessoa vê um botão cinza e não sabe o que falta. Deixe tocar e mostre os erros.

> [!atencao] Validar aqui não protege nada
>
> Alguém pode falar direto com o servidor, sem o seu aplicativo. A validação na tela é uma **gentileza**, para responder na hora. A que vale é a do servidor, e a tela precisa [saber mostrar a resposta dele](/conceitos/validacao-no-servidor-no-flutter).
