> [!definicao]
>
> **Feature flag**, ou chave de funcionalidade, é uma pergunta de sim ou não que o aplicativo faz antes de mostrar algo, e cuja resposta **pode mudar sem publicar outra versão**. Com ela, o código novo vai para as lojas desligado e se acende depois, aos poucos.

> [!analogia] O quadro de luz
>
> A casa tem um disjuntor geral e um para cada **cômodo**. Queimou a tomada do banheiro? Desliga-se o do banheiro, e a geladeira continua. O eletricista instala o chuveiro novo com aquele disjuntor desligado e só liga quando todos saíram de perto. Sem o quadro, trocar uma lâmpada deixaria a casa no escuro.

```animacao
disjuntor-de-cada-comodo-fl
```

## Por que em aplicativo pesa mais

Em um site, desfazer leva minutos. Em um aplicativo, a correção passa pela revisão da loja, e muita gente demora semanas para atualizar. A versão com defeito **continua no bolso das pessoas**. Uma chave desliga a parte ruim em todos os aparelhos, sem publicar nada.

São quatro usos, com vidas bem diferentes:

| Uso | Exemplo | Vive |
| --- | --- | --- |
| **Liberação** | A nova busca, para 10% e depois para todos | Semanas |
| **Emergência** | Desligar a leitura de código de barras | Sempre, e quase nunca usada |
| **Experimento** | Qual texto do botão traz mais reservas | Dias |
| **Permissão** | O que só o clube de assinantes tem | Sempre. É regra do produto, e o servidor decide |

A última não é bem uma flag. Se a chave dá acesso a algo pago, quem confere é o servidor.

## Uma lista só

O pior jeito é um texto solto, `flags['nova_busca']`, em vinte lugares. O nome se erra, e ninguém sabe quais existem. Em um `enum`, a lista tem tipo, valor de fábrica, dono e **data para morrer**:

```dart chave.dart
enum Chave {
  novaBusca('nova_busca', dono: 'acervo', apagarEm: '2027-05-01'),
  leitorDeCodigo('leitor_de_codigo', deFabrica: true, dono: 'balcão'); // emergência: fica

  const Chave(this.nome, {this.deFabrica = false, required this.dono, this.apagarEm});

  /// Como o servidor a chama.
  final String nome;

  /// Vale enquanto ninguém respondeu.
  final bool deFabrica;
  final String dono;
  final String? apagarEm;
}
```

O valor de fábrica é o que vale no primeiro uso, sem rede. Para uma liberação, `false`. Para uma emergência, `true`: a leitura de código funciona até alguém desligar.

## Quem responde

A resposta pode vir de três lugares, nesta ordem:

**Quem manda na resposta**

```fluxo
Troca à mão, no aparelho de quem testa
O servidor de configuração
O valor de fábrica
```

```dart chaves.dart
import 'dart:convert';

import 'chave.dart';

/// O que o servidor sabe de uma chave: ligada, e para quantos de cada cem.
class Regra {
  const Regra({required this.ligada, this.porcento = 100});
  final bool ligada;
  final int porcento;
}

class Chaves {
  Chaves({required this.pessoa, Map<String, Regra> regras = const {}, this.trocas = const {}})
    : _regras = Map.unmodifiable(regras);

  /// Um código estável da pessoa ou da instalação.
  final String pessoa;
  final Map<Chave, bool> trocas;
  final Map<String, Regra> _regras;

  bool ligada(Chave chave) {
    if (trocas[chave] case final aMao?) return aMao;
    final regra = _regras[chave.nome];
    if (regra == null) return chave.deFabrica;
    return regra.ligada && _posicao(chave) < regra.porcento;
  }

  /// De 0 a 99, sempre o mesmo para esta pessoa e esta chave.
  int _posicao(Chave chave) {
    var conta = 0x811c9dc5;
    for (final byte in utf8.encode('${chave.nome}:$pessoa')) {
      conta ^= byte;
      // Multiplicar em duas partes: na web, um inteiro só é exato até 2^53.
      conta = (conta * 0x193 + ((conta & 0xff) << 24)) & 0xffffffff;
    }
    return conta % 100;
  }
}
```

A função `_posicao` é o coração da liberação gradual. Ela transforma o código da pessoa em um número de 0 a 99. Com 10%, entram os de 0 a 9. Três cuidados estão nela:

- **Não é sorteio.** Um `Random()` mostraria a busca nova hoje e a velha amanhã, para a mesma pessoa.
- **Não é `hashCode`.** O Dart não promete que ele seja o mesmo em outra versão ou em outra plataforma.
- **O nome da chave entra na conta.** Sem ele, seriam sempre as **mesmas** pessoas as primeiras em tudo.

Vamos conferir com dez mil pessoas:

```dart
import 'chave.dart';
import 'chaves.dart';

void main() {
  Set<int> quemVe(int porcento) => {
    for (var i = 0; i < 10000; i++)
      if (Chaves(
        pessoa: 'leitor-$i',
        regras: {'nova_busca': Regra(ligada: true, porcento: porcento)},
      ).ligada(Chave.novaBusca))
        i,
  };

  final dez = quemVe(10);
  final trinta = quemVe(30);
  print('com 10%: ${dez.length}');
  print('com 30%: ${trinta.length}');
  print('quem já via continua vendo: ${trinta.containsAll(dez)}');

  print('sem resposta do servidor: ${Chaves(pessoa: 'ana').ligada(Chave.leitorDeCodigo)}');
  print('desligada às pressas: ${Chaves(
    pessoa: 'ana',
    regras: {'leitor_de_codigo': const Regra(ligada: false)},
  ).ligada(Chave.leitorDeCodigo)}');
}
```

```text
com 10%: 997
com 30%: 3002
quem já via continua vendo: true
sem resposta do servidor: true
desligada às pressas: false
```

A terceira linha importa: ao subir de 10 para 30, ninguém **perde** o que já tinha.

## Com o Firebase Remote Config

O serviço do Google guarda as respostas e tem um painel para mudá-las. Ele já faz a porcentagem do lado dele, então a chave chega como sim ou não. Uma classe adapta:

```dart chaves_do_firebase.dart
import 'package:firebase_remote_config/firebase_remote_config.dart';

import 'chave.dart';

class ChavesDoFirebase {
  ChavesDoFirebase(this._servico);
  final FirebaseRemoteConfig _servico;

  /// Na abertura. Não espera a rede: usa o que chegou na última vez.
  Future<void> abrir() async {
    await _servico.setConfigSettings(
      RemoteConfigSettings(
        fetchTimeout: const Duration(seconds: 10),
        minimumFetchInterval: const Duration(hours: 1),
      ),
    );
    await _servico.setDefaults({for (final c in Chave.values) c.nome: c.deFabrica});
    await _servico.activate();
  }

  /// Depois da primeira tela. Vale na próxima abertura.
  Future<void> buscar() => _servico.fetch();

  bool ligada(Chave chave) => _servico.getBool(chave.nome);
}
```

São duas etapas, e a ordem é uma escolha sua. **`fetch`** traz os valores. **`activate`** passa a usá-los. A documentação chama este jeito, de ativar na abertura o que veio da última vez, de uma das estratégias recomendadas: a tela não espera a rede, nem muda no meio do uso.

- O intervalo padrão entre buscas é de **12 horas**. Para emergências, a escuta em tempo real, `onConfigUpdated`, passa por cima dele.
- Os valores são **públicos**. Qualquer pessoa com o aplicativo consegue lê-los. Nada de senha, preço secreto ou nome de projeto que ninguém pode saber.

Há serviços parecidos, como LaunchDarkly, Unleash e PostHog, ou um arquivo JSON no seu servidor. A classe `Chaves` não muda.

## Onde perguntar

Pergunte **uma vez, no alto**, e troque a peça inteira:

```dart
import 'package:material_ui/material_ui.dart';

import 'chave.dart';
import 'chaves.dart';

Widget telaDeBusca(Chaves chaves) =>
    chaves.ligada(Chave.novaBusca) ? const BuscaNova() : const BuscaAntiga();

class BuscaNova extends StatelessWidget {
  const BuscaNova({super.key});
  @override
  Widget build(BuildContext context) => const Text('Busca por foto da capa');
}

class BuscaAntiga extends StatelessWidget {
  const BuscaAntiga({super.key});
  @override
  Widget build(BuildContext context) => const Text('Busca por título');
}
```

Dois mundos separados. Apagar o antigo, depois, é apagar um arquivo e uma linha. Se a pergunta estiver espalhada em dez `if`, apagar vira um projeto, e ninguém apaga.

A regra e o domínio não devem saber de chaves. Quem monta o aplicativo decide qual peça entregar, como em [injeção de dependência](/conceitos/injecao-de-dependencia-no-flutter).

## Chave de compilação é outra coisa

`--dart-define` também liga e desliga:

```dart
const paraTeste = bool.fromEnvironment('PARA_TESTE');

void main() => print(paraTeste ? 'com ferramentas de teste' : 'versão da loja');
```

```text
versão da loja
```

```bash
flutter build appbundle --dart-define=PARA_TESTE=true
```

O valor é fixado **ao compilar**. O código do lado falso nem vai no pacote, o que é ótimo para ferramentas internas. Mas ele não muda depois de publicado, então não serve para liberar nem para emergência. Veja [flavors e ambientes](/conceitos/flavors-e-ambientes-no-flutter).

## A chave precisa morrer

Cada chave dobra os caminhos. Cinco chaves são trinta e duas combinações, e ninguém testou todas. O remédio é a data, com um teste que a cobra:

```dart
import 'package:test/test.dart';

import 'chave.dart';

List<String> vencidas(DateTime hoje) => [
  for (final chave in Chave.values)
    if (chave.apagarEm case final dia? when hoje.isAfter(DateTime.parse(dia)))
      '${chave.nome}, de ${chave.dono}: era para sair em $dia',
];

void main() {
  test('nenhuma chave passou da hora', () {
    expect(vencidas(DateTime(2027, 4)), isEmpty);
    print(vencidas(DateTime(2027, 6)));
  });
}
```

```text
[nova_busca, de acervo: era para sair em 2027-05-01]
```

No projeto, o teste usa `DateTime.now()`. Um dia ele falha, e a equipe escolhe: apaga a chave ou muda a data, por escrito. Prefira que ele rode em uma tarefa semanal, para não travar uma correção urgente por causa disso.

## A vida de uma chave

1. Nasce desligada, com dono e data.
2. A equipe liga à mão nos próprios aparelhos.
3. 5%, com os olhos no [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter).
4. 25%, 50%, 100%, com alguns dias entre um passo e outro.
5. Duas semanas em 100%, sem susto.
6. **Apaga-se o caminho antigo, a chave e a linha no painel.**

O último passo é o que mais falta. Coloque-o na mesma tarefa do primeiro.

> [!sim] Registrar com a falha
>
> O relatório de falhas leva a lista das chaves ligadas. “Só acontece com a busca nova” se descobre em um minuto, e não em dois dias.

> [!nao] Trocar no meio
>
> A pessoa digita na busca, o valor chega, e a tela vira outra na mão dela. Leia ao abrir a tela e guarde até sair.

> [!atencao] Versões antigas também obedecem
>
> A chave vai para **todas** as versões instaladas. Se a primeira tentativa tinha um defeito, ligar de novo religa o defeito em quem não atualizou. Use a condição de versão mínima do painel, ou um nome novo.
