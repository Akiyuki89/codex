> [!definicao]
>
> Entre o seu celular e o público existe um degrau: a **versão de teste**. As lojas entregam o mesmo arquivo que irá para a produção, só que a uma lista de convidados. No Android são as **faixas de teste** do Google Play. No iOS, o **TestFlight**.

> [!analogia] A pré-estreia
>
> Antes de o filme ir para as salas, o estúdio convida **poucas pessoas** e apaga a luz. A cópia é a definitiva, e não o rascunho. Ninguém pergunta "gostou?". Perguntam **em que cena você olhou o relógio**. E a fichinha do convidado já vem com o número da sessão impresso, porque ele não vai lembrar.

```animacao
pre-estreia-fl
```

## Por que a mesma cópia

Mandar um APK por mensagem parece mais simples. Mas o arquivo da loja passa por etapas que o seu não passou: a assinatura do Google, a divisão por aparelho, a instalação por cima da anterior. Há defeitos que só nascem ali, como o login que falha porque a [chave é outra](/conceitos/assinatura-para-android-e-ios-no-flutter).

## Google Play: as faixas

| Faixa | Quem entra | Demora | Serve para |
| --- | --- | --- | --- |
| **Interna** | até 100 e-mails | minutos | o time, todo dia |
| **Fechada** | listas ou grupos que você escolhe | passa por revisão | clientes convidados |
| **Aberta** | qualquer pessoa, pela página da loja | passa por revisão | beta público |
| **Produção** | todo mundo | passa por revisão | |

Quem está na interna não recebe a fechada nem a aberta. Para trocar, a pessoa sai de uma e entra na outra.

O convite é um **link**. A pessoa aceita no navegador, com a mesma conta Google do celular, e depois instala pela loja. Metade dos "não funcionou" do primeiro dia é conta trocada.

A [regra dos 12 testadores por 14 dias](/conceitos/google-play-e-app-store-no-flutter) conta na faixa **fechada**. Teste interno não vale para ela.

## Apple: o TestFlight

| | Internos | Externos |
| --- | --- | --- |
| Quem | gente do seu time no App Store Connect | qualquer pessoa, por e-mail ou link |
| Quantos | até 100 | até 10.000 |
| Revisão | não espera | a primeira versão passa por ela |
| Prazo de cada versão | 90 dias | 90 dias |

O testador instala o aplicativo TestFlight, aceita o convite e recebe as versões novas por ali. Ao tirar uma foto da tela, ele pode mandar um comentário junto.

Os **90 dias** pegam quem usa o TestFlight como distribuição para clientes. Um dia o aplicativo para de abrir para todos. Envie uma versão nova antes.

```bash
flutter build ipa
xcrun altool --upload-app --type ios -f build/ios/ipa/*.ipa \
  --apiKey "$CHAVE_ID" --apiIssuer "$EMISSOR_ID"
```

Depois do envio, a Apple processa o arquivo. O roteiro do Flutter fala em receber o e-mail em até meia hora.

## Ensaio ou produção?

Os convidados mexem em **dados de quem**? São dois testes diferentes:

| Quem testa | Sabor | Servidor |
| --- | --- | --- |
| Time, à procura de defeito | ensaio | ensaio, pode quebrar tudo |
| Clientes convidados | produção | produção, com os dados deles |

Um cliente no servidor de ensaio não acha os próprios livros e desiste. O time no servidor de produção apaga um empréstimo de verdade. Os [flavors](/conceitos/flavors-e-ambientes-no-flutter) resolvem, com nomes e ícones diferentes.

## O que pedir

"Testem e me digam o que acharam" traz silêncio. Peça **tarefas**, e curtas:

```text Mensagem aos convidados da versão 1.5
Oi! Chegou a 1.5 do Sebinho. Leva cinco minutos:

1. Procure um livro que você já leu e reserve.
2. Desligue a internet e tente renovar um empréstimo.
3. Ligue de novo e veja se a renovação aparece.

Se travar ou der dúvida, toque em Ajuda, Contar um problema.
O que NÃO precisa olhar: as capas novas, que ainda vão mudar.
```

A última linha poupa trinta mensagens sobre o que você já sabe.

## Um relato que se possa usar

"Não funciona" não ajuda. Mas ninguém lembra a versão, o aparelho e o caminho que fez. O aplicativo sabe tudo isso. Uma classe guarda os últimos passos e monta o texto:

```dart relato.dart
/// Guarda os últimos passos. Só nomes de telas e ações, nunca o que se digitou.
class Trilha {
  Trilha({this.maximo = 5, DateTime Function()? agora})
    : _agora = agora ?? DateTime.now;

  final int maximo;
  final DateTime Function() _agora;
  final _passos = <(DateTime, String)>[];

  void anotar(String passo) {
    _passos.add((_agora(), passo));
    if (_passos.length > maximo) _passos.removeAt(0);
  }

  List<String> linhas() {
    final fim = _agora();
    return [
      for (final (hora, passo) in _passos)
        '- há ${fim.difference(hora).inSeconds} s: $passo',
    ];
  }
}

String montarRelato({
  required String oQueHouve,
  required String versao,
  required String sistema,
  required String tamanho,
  required String idioma,
  required Trilha trilha,
}) => [
  oQueHouve.trim(),
  '',
  'Versão: $versao',
  'Sistema: $sistema',
  'Tela: $tamanho',
  'Idioma: $idioma',
  'Últimos passos:',
  ...trilha.linhas(),
].join('\n');
```

```text
Reservei e o botão ficou girando.

Versão: 1.5.0 (61)
Sistema: Android 14
Tela: 360 x 800, letra 1.3
Idioma: pt_BR
Últimos passos:
- há 38 s: tela acervo
- há 18 s: tela livro
- há 12 s: tocou em reservar
```

A letra em 1.3 é uma pista que ninguém contaria. A pessoa **vê** o texto antes de enviar, e pode apagar o que quiser. Os passos dizem só nomes de tela: nada de título de livro, busca ou e-mail.

Os passos se anotam sozinhos com um **observador de navegação**, ligado ao roteador:

```dart
import 'package:material_ui/material_ui.dart';

import 'relato.dart';

class ObservadorDaTrilha extends NavigatorObserver {
  ObservadorDaTrilha(this.trilha);

  final Trilha trilha;

  @override
  void didPush(Route<dynamic> route, Route<dynamic>? previousRoute) {
    trilha.anotar('tela ${route.settings.name ?? 'sem nome'}');
  }

  @override
  void didPop(Route<dynamic> route, Route<dynamic>? previousRoute) {
    trilha.anotar('voltou para ${previousRoute?.settings.name ?? 'sem nome'}');
  }
}
```

No go_router, ele entra na lista `observers`, e o nome é o `name` de cada `GoRoute`.

Travou de vez? Aí não há relato. Quem conta é o [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter), que precisa estar ligado **já nesta fase**.

## Outros caminhos

- **Firebase App Distribution**: envia o APK ou o IPA direto, sem a loja. Bom para o dia a dia do time. No iOS, cada aparelho precisa estar cadastrado antes.
- **Instalar pelo cabo**: `flutter install`. Serve para o celular na sua mão.

## Um ritmo que funciona

**Uma versão, do time ao público**

```fluxo
Segunda: a versão vai para a faixa interna, com as três tarefas.
Quarta: os defeitos graves foram consertados, e o build novo subiu.
Quinta: vai para os convidados de fora.
Segunda seguinte: sem defeito grave novo, segue para a produção.
```

Na produção, ela ainda não chega a todos de uma vez. É a [liberação gradual](/conceitos/liberacao-gradual-e-volta-atras-no-flutter).

- [ ] Os convidados sabem quais três coisas experimentar
- [ ] O relato sai com versão, sistema e tamanho da tela
- [ ] O relatório de falhas está ligado e foi testado
- [ ] Alguém responde a cada mensagem, nem que seja "vimos"
- [ ] A versão do TestFlight não vence antes da próxima

> [!sim] Quando usar
>
> Em toda versão, ao menos com o time. Com gente de fora, quando muda algo que as pessoas usam todo dia.

> [!nao] Quando não usar
>
> Como lugar permanente para clientes. As versões vencem, os lugares são contados, e a pessoa não deixa avaliação na loja.

> [!atencao] Resumindo
>
> A sala é pequena, a cópia é a definitiva, e a pergunta é precisa. Quem sai da pré-estreia e recebe um obrigado volta na próxima.
