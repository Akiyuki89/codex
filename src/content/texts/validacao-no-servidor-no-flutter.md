> [!definicao]
>
> Há respostas que o aplicativo **não tem como saber**: se o e-mail já está cadastrado, se o último exemplar acabou de sair. A tela envia, o servidor confere e devolve a lista do que está errado. **Validação no servidor**, do lado da tela, é pôr cada erro **no campo dele**, sem perder o que foi digitado.

> [!analogia] A poltrona do cinema
>
> No mapa, a poltrona F7 está livre. Você escolhe, digita os dados, paga. Nesse meio tempo, **outra pessoa comprou a F7**. O seu mapa não estava errado: estava **velho**. Só a bilheteria sabe a verdade, e só no momento da venda. Um bom site volta ao mapa, marca a F7 em vermelho e **mantém** o nome e o cartão que você já digitou.

```animacao
poltrona-vendida-fl
```

## O caminho completo

**Da tela ao servidor, e de volta**

```fluxo
A tela confere o que sabe: preenchido, com @
Está certo? Envia, e trava o botão
O servidor responde: tudo bem, ou a lista de erros por campo
A tela põe cada erro no seu campo
A pessoa corrige, e aquele erro some
```

## A resposta como um valor

O servidor costuma responder com o nome do campo e a mensagem, com o código 422:

```json
{ "erros": { "email": "Este e-mail já tem cadastro" } }
```

No aplicativo, os três finais possíveis viram três classes:

```dart resposta.dart
sealed class Resposta {}

class Cadastrado extends Resposta {}

class Recusado extends Resposta {
  Recusado(this.erros);
  final Map<String, String> erros;
}

class SemConexao extends Resposta {}
```

Recusar um cadastro não é uma falha do programa. É uma resposta esperada, e por isso [vale como valor](/conceitos/erros-como-valores-em-dart), e não como exceção.

## A tela

O **`forceErrorText`** mostra o erro que veio de fora. Enquanto ele existir, o `validator` nem é chamado:

```dart cadastro.dart
import 'package:material_ui/material_ui.dart';

import 'resposta.dart';

class Cadastro extends StatefulWidget {
  const Cadastro({super.key, required this.cadastrar});

  final Future<Resposta> Function(String email) cadastrar;

  @override
  State<Cadastro> createState() => _CadastroState();
}

class _CadastroState extends State<Cadastro> {
  final _form = GlobalKey<FormState>();
  final _email = TextEditingController();
  Map<String, String> _erros = {};
  bool _enviando = false;

  @override
  void dispose() {
    _email.dispose();
    super.dispose();
  }

  Future<void> _enviar() async {
    if (!_form.currentState!.validate()) return;
    final avisos = ScaffoldMessenger.of(context);
    setState(() => _enviando = true);
    final resposta = await widget.cadastrar(_email.text.trim());
    if (!mounted) return;
    setState(() {
      _enviando = false;
      _erros = resposta is Recusado ? resposta.erros : {};
    });
    final texto = switch (resposta) {
      Cadastrado() => 'Cadastro feito',
      Recusado() => null,
      SemConexao() => 'Sem conexão. Nada foi perdido: tente de novo.',
    };
    if (texto != null) avisos.showSnackBar(SnackBar(content: Text(texto)));
  }

  @override
  Widget build(BuildContext context) {
    return Form(
      key: _form,
      child: Column(
        children: [
          TextFormField(
            controller: _email,
            decoration: const InputDecoration(labelText: 'E-mail'),
            validator: (t) => t!.contains('@') ? null : 'Falta o @',
            forceErrorText: _erros['email'],
            onChanged: (_) {
              if (_erros.containsKey('email')) {
                setState(() => _erros = {..._erros}..remove('email'));
              }
            },
          ),
          FilledButton(
            onPressed: _enviando ? null : _enviar,
            child: Text(_enviando ? 'Enviando...' : 'Cadastrar'),
          ),
        ],
      ),
    );
  }
}
```

```text
Enviou sem o @
  campo 'ana', erro: Falta o @, idas ao servidor: 0
Enviou um e-mail repetido
  campo 'ana@exemplo.com', erro: Este e-mail já tem cadastro, idas ao servidor: 1
Mexeu no campo
  campo 'ana.s@exemplo.com', erro: nenhum, idas ao servidor: 1
Enviou com a rede caída
  campo 'ana.s@exemplo.com', erro: nenhum, idas ao servidor: 2, aviso: Sem conexão. Nada foi perdido: tente de novo.
```

Quatro coisas a notar:

1. O erro simples nem foi ao servidor.
2. O repetido apareceu **no campo**, e não em uma janela.
3. Ao mexer, ele sumiu. Se ficasse, a pessoa não saberia se acertou.
4. A rede caiu, e o texto **continuou lá**.

## Por que não dentro do validator

`validator` precisa responder **na hora**. Marcá-lo como `async` nem compila, porque ele devolveria um `Future`, e não um texto. E ele roda a cada conferência: com a validação ao digitar, seria um pedido por letra.

## Conferir antes do envio?

“Nome de usuário disponível” enquanto se digita é agradável. Faça com cuidado:

- espere a pessoa parar de digitar, uns 400 milésimos;
- **ignore respostas velhas**: a de “an” pode chegar depois da de “ana”. Guarde qual foi o último texto perguntado e compare;
- trate como uma **dica**. A poltrona pode ser vendida entre a dica e o envio. Quem decide é a resposta do envio.

## Erros que não são de um campo

| Resposta | Onde mostrar |
| --- | --- |
| Um campo errado | No campo |
| O livro acabou de ser reservado por outra pessoa | No alto do formulário, com uma saída: “entrar na fila” |
| Sem rede, servidor fora | Aviso, com tentar de novo |
| Sessão vencida | [Entrar de novo](/conceitos/rotas-protegidas-por-login-no-flutter), e voltar aqui |

> [!sim] Combine os nomes dos campos com o servidor
>
> Se ele manda `email_address` e a tela procura `email`, o erro some em silêncio. Mostre em algum lugar visível todo erro que não encontrou o seu campo.

> [!nao] Limpar o formulário depois do erro
>
> Obriga a digitar tudo outra vez para corrigir uma letra. Só limpe depois do sucesso.

> [!atencao] “Este e-mail já tem cadastro” revela algo
>
> Em aplicativos sensíveis, a frase conta a um curioso quem é cliente. Uma saída é responder sempre “enviamos um e-mail para você”, e explicar a situação só na mensagem, que apenas o dono lê. Decida com quem cuida da segurança.
