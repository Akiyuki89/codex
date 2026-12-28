> [!definicao]
>
> Uma **dependência** é código de outra pessoa dentro do seu aplicativo. Ela lê os mesmos arquivos, usa a mesma rede e tem as mesmas permissões que você. **Dependências seguras** é o hábito de saber quais são, travar as versões e descobrir depressa quando uma delas tem um defeito.

> [!analogia] O recall do brinquedo
>
> A fábrica descobre que a rodinha de um brinquedo se solta e faz um **recall**: avisa na TV e troca de graça. Quem guardou a caixa, com o **número do lote**, confere em um minuto. Quem não guardou, não sabe se o do filho é daqueles. E há quem ouça o aviso e pense "depois eu vejo". O aviso só protege quem **sabe o que tem em casa** e age.

```animacao
recall-do-brinquedo-fl
```

## Quem mora no seu aplicativo

O `pubspec.yaml` mostra os pacotes que você escolheu. Eles trouxeram outros, que trouxeram outros. Para ver a família inteira:

```bash
dart pub deps
```

Um projeto de exemplo com **duas** linhas, `http` e `dio`, recebeu catorze pacotes. Os doze a mais são as dependências **transitivas**. Elas também entram no aplicativo, e as falhas delas também.

## O aviso que passa batido

Criamos um projeto com duas versões antigas de propósito e rodamos `dart pub get`:

```text Trecho da resposta
+ dio 4.0.0 (affected by advisories: [^0], [^1], 5.12.0 available)
+ http 0.13.0 (affected by advisory: [^2], 1.7.0 available)
Changed 11 dependencies!
Dependencies are affected by security advisories:
  [^0]: https://github.com/advisories/GHSA-9324-jv53-9cc8
  [^1]: https://github.com/advisories/GHSA-jwpw-q68h-r678
  [^2]: https://github.com/advisories/GHSA-4rgh-jx4f-qfcq
```

**Advisory** é o aviso de recall: um texto público com o defeito, as versões atingidas e a que conserta. O Dart consulta a base do GitHub sozinho.

O detalhe perigoso é outro: o comando terminou com **sucesso**. No computador, a mensagem some entre dez linhas. No **CI**, o robô que confere cada envio de código, fica tudo verde, e ninguém lê.

## Fazer o aviso barrar

O `dart pub outdated --json` traz a mesma informação em um formato que um programa lê. Vinte linhas transformam o aviso em erro:

```dart tool/conferir_avisos.dart
import 'dart:convert';
import 'dart:io';

/// Pacotes em uso com aviso de segurança, retirados ou abandonados.
Map<String, List<String>> problemas(String jsonDoPub) {
  final pacotes = (jsonDecode(jsonDoPub) as Map)['packages'] as List;
  return {
    for (final p in pacotes.cast<Map<String, dynamic>>())
      if (p['current'] != null)
        '${p['package']} ${(p['current'] as Map)['version']}': [
          if (p['isCurrentAffectedByAdvisory'] == true) 'aviso de segurança',
          if (p['isCurrentRetracted'] == true) 'versão retirada',
          if (p['isDiscontinued'] == true) 'pacote abandonado',
        ],
  }..removeWhere((_, motivos) => motivos.isEmpty);
}

Future<void> main() async {
  final pub = await Process.run('dart', ['pub', 'outdated', '--json']);
  if (pub.exitCode != 0) {
    stderr.write(pub.stderr);
    exitCode = pub.exitCode;
    return;
  }
  final achados = problemas(pub.stdout as String);
  achados.forEach((pacote, motivos) {
    print('$pacote: ${motivos.join(', ')}');
  });
  if (achados.isNotEmpty) exitCode = 1;
}
```

Passamos a ele a resposta do projeto de exemplo, com um pacote abandonado a mais:

```text
dio 4.0.0: aviso de segurança
http 0.13.0: aviso de segurança
pedantic 1.11.1: pacote abandonado
```

Rode uma vez por dia, além de a cada envio. O recall sai quando sai: um projeto **parado** há três meses pode ganhar um aviso hoje.

Nem todo aviso atinge você. Se a falha está em uma função que o aplicativo não usa, dá para calar **aquele** aviso, com o motivo ao lado:

```yaml pubspec.yaml
ignored_advisories:
  # Só afeta quem deixa a pessoa escolher o método HTTP. Rever em março.
  - GHSA-9324-jv53-9cc8
```

## O número do lote

O **`pubspec.lock`** anota a versão exata de cada pacote e uma **impressão digital** do conteúdo:

```yaml pubspec.lock
  http:
    dependency: "direct main"
    description:
      name: http
      sha256: "79f17b885a65319586e991fd2a5adaf1cb5d42e2a5c284ed9eb214fb7fa0346c"
      url: "https://pub.dev"
    source: hosted
    version: "1.7.0"
```

Se alguém trocar o conteúdo dessa versão, a impressão não bate. Em um aplicativo, o arquivo **vai para o Git**. Sem ele, cada computador resolve as versões por conta própria.

Falta impedir que a troca passe em silêncio. Mudamos um pedaço da impressão digital e pedimos a instalação estrita:

```bash
dart pub get --enforce-lockfile
```

```text Trecho da resposta
The existing content-hash from pubspec.lock doesn't match contents for:
 * http-1.7.0 from "https://pub.dev"
Unable to satisfy `pubspec.yaml` using `pubspec.lock`.
```

Dessa vez, o comando terminou com **erro**, e o CI para. Sem a opção, o `pub get` avisa, **atualiza o arquivo** e segue. No CI, use sempre a versão estrita.

## Atualizar sem susto

| Comando | O que faz |
| --- | --- |
| `flutter pub outdated` | Mostra o que há de novo, sem mexer em nada |
| `flutter pub upgrade` | Sobe até onde o `pubspec.yaml` permite |
| `flutter pub upgrade --major-versions` | Sobe tudo e reescreve o `pubspec.yaml` |
| `flutter pub upgrade http` | Sobe só o `http`, e o que ele exigir |

Um roteiro que funciona:

1. **Toda semana**, as versões pequenas, em uma mudança só. Os testes dizem se passou.
2. **Uma por vez**, as versões grandes, lendo a página *Changelog* do pacote.
3. **No mesmo dia**, as que têm aviso de segurança.
4. **Sem pressa** nas recém-lançadas. Um pacote sequestrado costuma ser descoberto em poucos dias. Esperar uma semana evita o pior, a não ser que a versão nova conserte uma falha.

Robôs como o Dependabot e o Renovate abrem essas mudanças sozinhos. O trabalho de ler continua seu.

## Antes de deixar entrar

Cada pacote a menos é um recall a menos. A escolha tem [artigo próprio](/conceitos/escolher-bons-pacotes-no-flutter). Aqui, só o olhar de segurança:

- O **publicador é verificado**? O selo mostra que o dono do domínio é mesmo quem publica.
- O nome está **certo**? Há quem publique nomes parecidos com os famosos, à espera de um erro de digitação.
- Que **permissões** ele acrescenta ao Android e ao iPhone? Compare antes e depois.
- Ele traz código **nativo** pronto, sem fonte? Isso nenhuma ferramenta do Dart examina.

> [!sim] Pacote do Git
>
> Uma dependência `git:` apontada para `main` muda sem avisar. Fixe com `ref:` e o código completo do envio, e volte para o pub.dev assim que puder.

> [!atencao] Uma pergunta para hoje
>
> "Se sair um aviso sobre o pacote X, em quanto tempo sabemos se usamos e publicamos a correção?". Com o arquivo de versões no Git, o aviso no CI e uma publicação automática, a resposta cabe em um dia.
