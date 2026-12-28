> [!definicao]
>
> **`TextField`** é a caixa em que a pessoa escreve. **`TextEditingController`** é um objeto ligado a ela que **lê** o texto, **troca** o texto e avisa quando ele muda. Sem controlador, o campo funciona do mesmo jeito, mas o seu código só fica sabendo do texto pelos avisos do próprio campo.

> [!analogia] O carro da autoescola
>
> O carro da autoescola tem **dois comandos** para as mesmas rodas. O aluno dirige do lado dele. O instrutor, com os próprios pedais, pode frear a qualquer momento, e sempre sabe a velocidade. A pessoa que digita é o aluno. O controlador é o instrutor: acompanha tudo e pode agir. Os dois mexem no **mesmo** texto.

```animacao
carro-da-autoescola-fl
```

## Um campo de busca

```dart busca.dart
import 'package:material_ui/material_ui.dart';

class Busca extends StatefulWidget {
  const Busca({super.key, required this.aoBuscar});

  final ValueChanged<String> aoBuscar;

  @override
  State<Busca> createState() => _BuscaState();
}

class _BuscaState extends State<Busca> {
  final _texto = TextEditingController();

  @override
  void dispose() {
    _texto.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: _texto,
      onSubmitted: widget.aoBuscar,
      textInputAction: TextInputAction.search,
      decoration: InputDecoration(
        labelText: 'Título ou autor',
        hintText: 'Ex.: Machado de Assis',
        prefixIcon: const Icon(Icons.search),
        suffixIcon: IconButton(
          onPressed: _texto.clear,
          icon: const Icon(Icons.clear),
          tooltip: 'Limpar',
        ),
      ),
    );
  }
}
```

- O controlador nasce em um campo do **`State`** e é descartado no **`dispose`**. Criado dentro do `build`, seria outro a cada desenho, e o texto sumiria.
- **`_texto.text`** lê e escreve. **`_texto.clear()`** apaga.
- **`textInputAction`** muda a tecla do canto do teclado: lupa, “próximo”, “concluir”.

```text
Digitou:         campo 'machado', buscas []
Tocou na lupa:   campo 'machado', buscas [machado]
Tocou em limpar: campo '', buscas [machado]
```

## Três jeitos de saber o que foi escrito

| Quando você quer saber | Use |
| --- | --- |
| No fim, ao tocar em um botão | `controlador.text` |
| A cada letra | `onChanged: (texto) => ...` |
| A cada letra, e também quando o **código** muda o texto | `controlador.addListener(...)` |

`onChanged` só avisa o que a **pessoa** digitou. O `clear()` do exemplo não o dispara. O ouvinte do controlador pega os dois, e também o movimento do cursor.

Em uma busca que consulta o servidor, não pergunte a cada letra. Espere a pessoa parar por uns 300 milésimos, com um [`Timer`](/conceitos/cancelar-e-limitar-o-tempo-em-dart) reiniciado a cada tecla.

## O que se escreve em volta

| Parâmetro | Aparência |
| --- | --- |
| `labelText` | O nome do campo. Sobe e fica pequeno ao digitar |
| `hintText` | Um exemplo, que **some** com a primeira letra |
| `helperText` | Uma explicação embaixo: “Como está na carteirinha” |
| `errorText` | O erro, em vermelho, no lugar da explicação |
| `counterText`, `maxLength` | Limite de letras, com contador |

Não use a dica no lugar do rótulo. Com o campo preenchido, ninguém lembra o que era para escrever ali.

## O teclado certo

- **`keyboardType`**: `emailAddress` traz o `@`, `number` traz os números, `phone`, o discador.
- **`textCapitalization`**: começar palavras ou frases com maiúscula.
- **`obscureText: true`**: esconde a senha. Junte um botão para mostrá-la.
- **`autofillHints: [AutofillHints.email]`**: o celular oferece o e-mail guardado. Para o código recebido por mensagem, `oneTimeCode`.
- **`maxLines: null`**: o campo cresce com o texto.

O teclado numérico **não impede** letras: dá para colar um texto qualquer. Quem impede é o [`inputFormatters`](/conceitos/mascaras-e-formatos-no-flutter).

## Mudar o texto sem bagunçar o cursor

Trocar `controlador.text` **esquece** a posição do cursor. Se a pessoa estava corrigindo uma letra no meio, ela se perde. Para controlar os dois, troque o **valor** inteiro:

```dart
import 'package:material_ui/material_ui.dart';

void preencher(TextEditingController campo, String texto) {
  campo.value = TextEditingValue(
    text: texto,
    selection: TextSelection(baseOffset: 0, extentOffset: texto.length),
  );
}
```

Aqui o texto entra já **selecionado**, pronto para ser aceito ou substituído.

> [!sim] Valor inicial no initState
>
> `TextEditingController(text: widget.livro.titulo)`, no campo do State com `late`. Definir o texto no `build` apaga o que a pessoa digitou a cada redesenho.

> [!nao] Guardar em dois lugares
>
> Copiar cada letra para uma variável com `setState`, além do controlador, cria dois textos que podem discordar. Escolha um dono.

> [!atencao] Escutar só para ligar um botão
>
> O botão “Buscar” deve ficar cinza com o campo em branco? Não redesenhe a tela a cada letra. O controlador é um [`ValueNotifier`](/conceitos/setstate-e-valuenotifier-no-flutter): ponha um `ValueListenableBuilder` só em volta do botão, com `valueListenable: _texto`.
