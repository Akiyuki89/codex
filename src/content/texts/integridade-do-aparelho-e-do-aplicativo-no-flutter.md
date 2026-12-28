> [!definicao]
>
> **Integridade** responde a duas perguntas do servidor. Este pedido veio do **meu aplicativo**, sem alteração? E ele roda em um **aparelho de verdade**, com o sistema original? A resposta não pode vir do próprio aplicativo. Ela vem em um **atestado** assinado pelo Google ou pela Apple, que o servidor confere.

> [!analogia] A firma reconhecida
>
> Alguém chega ao banco com uma carta: "autorizo a retirada, assinado Ana". O caixa pergunta: "esta assinatura é da Ana?". Responder "é sim, pode confiar" não vale nada, porque quem responde é o **interessado**. Por isso existe o cartório. Ele compara a firma e põe um **selo** que o caixa sabe verificar. O selo vale para aquela carta, naquele dia.

```animacao
selo-do-cartorio-fl
```

## Por que não perguntar ao próprio aplicativo

O caminho que parece natural é este:

```dart
Future<void> renovarEmprestimo(Future<bool> Function() temRoot) async {
  if (await temRoot()) throw StateError('Aparelho não permitido');
  // chama o servidor
}
```

**Root** (no Android) e **jailbreak** (no iPhone) são modificações que dão ao dono poder total sobre o sistema. Quem tem esse poder troca a resposta da função `temRoot` por `false`, e fim. Pior: quem ataca nem precisa do aplicativo. Ele copia o endereço do servidor e manda pedidos de um computador.

Por isso, a decisão mora no **servidor**, e a prova vem de fora:

**O caminho do atestado**

```fluxo
Aplicativo: pede um atestado para esta operação
Google ou Apple: examina o aplicativo e o aparelho, e assina
Aplicativo: manda o pedido e o atestado ao nosso servidor
Servidor: confere a assinatura e decide
```

## O que cada loja atesta

| | Android: **Play Integrity** | iPhone: **App Attest** |
| --- | --- | --- |
| O aplicativo é o publicado? | Sim | Sim |
| O aparelho é confiável? | Em níveis: básico, aparelho certificado, forte | Usa uma chave presa ao chip do aparelho |
| Foi instalado pela loja? | Sim | |
| Limite de uso | 10 mil pedidos por dia, e dá para pedir mais | Aumente o uso aos poucos |
| Sem suporte | Aparelhos sem os serviços do Google | Alguns aparelhos: pergunte antes de usar |

## No Flutter, com o App Check

O **Firebase App Check** embrulha os dois serviços. O pacote pede o atestado, troca por um **token** de vida curta e renova sozinho:

```bash
flutter pub add firebase_app_check
```

```dart main.dart
import 'package:firebase_app_check/firebase_app_check.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  await FirebaseAppCheck.instance.activate(
    providerAndroid: kDebugMode
        ? const AndroidDebugProvider()
        : const AndroidPlayIntegrityProvider(),
    providerApple: kDebugMode
        ? const AppleDebugProvider()
        : const AppleAppAttestWithDeviceCheckFallbackProvider(),
  );
  runApp(const MaterialApp(home: Text('Sebinho')));
}
```

- O **provider de debug** existe porque o emulador não passa no exame. Ele usa um token que você cadastra no painel. **Nunca** o publique.
- O **`WithDeviceCheckFallback`** usa um serviço mais simples da Apple quando o App Attest não está disponível.

Os serviços do Firebase conferem o token sozinhos, depois que você liga a exigência no painel. Para o **nosso** servidor, o token vai em um cabeçalho:

```dart pedido.dart
import 'package:firebase_app_check/firebase_app_check.dart';
import 'package:http/http.dart' as http;

Future<http.Response> renovar(int emprestimo, String sessao) async {
  final atestado = await FirebaseAppCheck.instance.getToken();
  return http.post(
    Uri.https('api.sebinho.exemplo', '/emprestimos/$emprestimo/renovar'),
    headers: {
      'Authorization': 'Bearer $sessao', // quem é a pessoa
      'X-Firebase-AppCheck': ?atestado, // de onde veio o pedido
    },
  );
}
```

São duas perguntas separadas. O atestado **não substitui** o login: ele diz que o aplicativo é verdadeiro, e não quem está usando.

## Decidir no servidor

Sim ou não é pouco. Entre um empréstimo de livro e uma transferência de dinheiro há uma distância, e o servidor pode graduar:

```dart decisao.dart
enum Atestado { bom, fraco, ausente, falso }

enum Resposta { segue, pedeConfirmacao, recusa }

/// Quanto maior o estrago possível, maior a exigência.
Resposta decidir(Atestado atestado, {required bool operacaoSensivel}) =>
    switch ((atestado, operacaoSensivel)) {
      (Atestado.falso, _) => Resposta.recusa,
      (Atestado.bom, _) => Resposta.segue,
      (_, false) => Resposta.segue, // e registra, para acompanhar
      (Atestado.fraco, true) => Resposta.pedeConfirmacao,
      (Atestado.ausente, true) => Resposta.recusa,
    };
```

```dart
for (final a in Atestado.values) {
  final comum = decidir(a, operacaoSensivel: false).name;
  final sensivel = decidir(a, operacaoSensivel: true).name;
  print('${a.name.padRight(8)} buscar livro: $comum | trocar senha: $sensivel');
}
```

```text
bom      buscar livro: segue | trocar senha: segue
fraco    buscar livro: segue | trocar senha: pedeConfirmacao
ausente  buscar livro: segue | trocar senha: recusa
falso    buscar livro: recusa | trocar senha: recusa
```

Buscar um livro continua funcionando para todos, menos para quem mandou um selo falsificado.

## Ligar sem expulsar ninguém

**Do observar ao bloquear**

```fluxo
Publicar o aplicativo que já manda o atestado
Observar por algumas semanas quantos pedidos chegam sem ele
Descobrir quem são: versões antigas, aparelhos sem Google, a sua própria equipe
Exigir primeiro nas operações sensíveis
Ampliar, olhando as reclamações
```

Bloquear no primeiro dia derruba quem ainda não atualizou o aplicativo. Os painéis do App Check e do Play mostram esses números antes da decisão.

> [!sim] Quem tem root não é bandido
>
> Há quem modifique o celular para acessibilidade, para usar um aparelho abandonado pelo fabricante ou por gosto. Negar um livro a essa pessoa não protege ninguém. Guarde o bloqueio para o que causa prejuízo de verdade.

## E os pacotes que detectam root?

Existem, e servem como **mais um sinal**: dificultam a vida de quem usa ferramentas prontas. Bancos os usam junto com o resto. Sozinhos, têm o defeito do começo deste artigo, e ainda acusam gente inocente.

A ordem de investimento que costuma render mais:

1. O servidor confere tudo: preço, dono do empréstimo, permissão.
2. Limite de pedidos por pessoa e por endereço.
3. Atestado nas operações sensíveis.
4. Sinais extras no aparelho.

> [!atencao] O teste da calculadora
>
> Imagine que alguém reescreveu o seu aplicativo do zero e fala com o seu servidor. O que essa pessoa consegue fazer de errado? Tudo o que aparecer na resposta se conserta **no servidor**, e não aqui.
