> [!definicao]
>
> **Dado sensível** é o que causa dano se outra pessoa ler: o token da sessão, uma chave, um documento. O sistema oferece um **cofre** para isso: o **Keychain**, no iPhone, e o **Keystore**, no Android. O pacote **`flutter_secure_storage`** usa os dois com a mesma chamada.

> [!analogia] O cofre e a gaveta
>
> As contas de luz ficam na **gaveta da sala**. A escritura da casa fica no **cofre do banco**. Ninguém põe tudo no cofre, porque ir até lá dá trabalho, nem tudo na gaveta. E o cofre não faz milagre: se você tira **uma cópia** da escritura e a esquece na mesa da cozinha, tanto faz a porta de aço.

```animacao
cofre-e-gaveta-fl
```

## O que vai para onde

| Dado | Lugar |
| --- | --- |
| Token de acesso e de renovação | Cofre |
| Chave que cifra o banco local | Cofre |
| Tema, idioma | [Preferências](/conceitos/shared-preferences-no-flutter) |
| Lista de livros emprestados | [Banco](/conceitos/banco-local-com-drift) |
| Senha da pessoa | **Lugar nenhum**. Use-a no login e esqueça |
| Chave de um serviço pago | [Nem no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-flutter) |

## Guardar os tokens

```bash
flutter pub add flutter_secure_storage
```

```dart cofre.dart
import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

typedef Tokens = ({String acesso, String renovacao});

class Cofre {
  const Cofre([
    this._cofre = const FlutterSecureStorage(
      iOptions: IOSOptions(
        accessibility: KeychainAccessibility.first_unlock_this_device,
      ),
    ),
  ]);

  static const _chave = 'sessao';

  final FlutterSecureStorage _cofre;

  Future<void> guardar(Tokens t) => _cofre.write(
    key: _chave,
    value: jsonEncode({'acesso': t.acesso, 'renovacao': t.renovacao}),
  );

  Future<Tokens?> ler() async {
    final texto = await _cofre.read(key: _chave);
    if (texto == null) return null;
    return switch (jsonDecode(texto)) {
      {'acesso': final String a, 'renovacao': final String r} =>
        (acesso: a, renovacao: r),
      _ => null,
    };
  }

  Future<void> limpar() => _cofre.delete(key: _chave);
}
```

Os dois tokens vão em **uma chave só**. Se fossem duas gravações, o aplicativo poderia fechar entre uma e outra e acordar com metade da sessão nova e metade da velha.

No teste, uma versão de memória entra no lugar do cofre:

```dart cofre_test.dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';

import 'cofre.dart';

void main() {
  test('guarda, lê e limpa a sessão', () async {
    FlutterSecureStorage.setMockInitialValues({});
    const cofre = Cofre();
    print(await cofre.ler());
    await cofre.guardar((acesso: 'a1', renovacao: 'r1'));
    print(await cofre.ler());
    await cofre.limpar();
    print(await cofre.ler());
  });
}
```

```text
null
(acesso: a1, renovacao: r1)
null
```

Isso confere a **nossa** classe. O cofre de verdade só existe em um aparelho.

## Como funciona por dentro

- **No iPhone**, o texto vai para o Keychain, um banco cifrado do sistema, separado dos arquivos do aplicativo.
- **No Android**, uma chave é criada dentro do **Keystore**, que não deixa ninguém copiá-la para fora. Em muitos aparelhos, ela mora em um chip próprio. O texto cifrado fica em um arquivo comum, e só essa chave o abre.
- **Na web**, o recurso é experimental. Ali, qualquer script da página alcança o que estiver guardado. Prefira a sessão em _cookie_ `HttpOnly`.

## Quando o cofre abre

No iPhone, `accessibility` diz em que momento o dado pode ser lido. O padrão é **`unlocked`**: só com a tela desbloqueada. Se uma notificação acordar o aplicativo com o celular no bolso, a leitura falha. Por isso o exemplo usa **`first_unlock_this_device`**: basta ter desbloqueado uma vez desde que ligou. O final do nome, “neste aparelho”, impede que o item vá junto quando a pessoa troca de iPhone.

## Cinco surpresas

1. **O Android pode devolver o cofre sem nada.** Quando a chave do Keystore se perde, o texto não abre mais. A opção `resetOnError`, **ligada por padrão**, apaga tudo para o aplicativo não cair. O seu código precisa aceitar `null` e levar ao login. Nunca guarde ali o único exemplar de algo.
2. **A cópia de segurança do Android.** Ela leva o arquivo cifrado para o aparelho novo, e a chave **não vai junto**. O resultado é o item 1. Exclua o arquivo do cofre nas regras de backup, com `android:dataExtractionRules`. Só `allowBackup="false"` não basta: em alguns aparelhos com Android 12 ou mais novo, a transferência direta entre celulares continua.
3. **O iPhone lembra depois de desinstalar.** Itens do Keychain costumam sobreviver. A pessoa reinstala meses depois e “já está logada”. Guarde nas preferências, que somem, uma marca de primeira abertura. Sem a marca, limpe o cofre.
4. **Ler custa.** Cada leitura atravessa para o código nativo. Leia uma vez, na abertura, e mantenha na memória.
5. **Não é banco.** São textos pequenos. Para muitos dados sensíveis, cifre o banco e guarde **a chave dele** no cofre.

## As cópias na mesa da cozinha

O segredo bem guardado escapa por outros lados:

- **Registros.** Um `print(resposta)` com o token fica visível para quem ligar o aparelho a um computador. Veja [registro de logs](/conceitos/registro-de-logs-em-dart).
- **Relatórios de falha**, que levam junto o último pedido com o cabeçalho.
- **A foto da lista de aplicativos.** Ao sair, o sistema fotografa a tela. No Android 15 ou mais novo, o Flutter tem o widget `SensitiveContent`, que esconde o conteúdo quando a tela é **compartilhada ou gravada**. Para bloquear também a captura, usa-se `FLAG_SECURE`, no código nativo.
- **A área de transferência**, quando o aplicativo copia um código por conta própria.

> [!sim] Guarde o mínimo
>
> O dado que não está no aparelho não vaza do aparelho. Precisa mesmo do CPF ali, ou só de saber que ele foi conferido?

> [!nao] Inventar a própria criptografia
>
> Cifrar com uma chave escrita no código é trancar a porta e deixar a chave na fechadura. Quem abre o aplicativo encontra as duas coisas.

> [!atencao] O cofre protege do ladrão, não do dono
>
> Em um aparelho modificado, com acesso total, um programa consegue pedir ao sistema que abra o cofre em nome do seu aplicativo. O cofre compra tempo. Quem limita o estrago é o servidor: token curto, sessão que pode ser cancelada e aviso de acesso novo.
