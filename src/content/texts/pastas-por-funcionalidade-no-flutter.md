> [!definicao]
>
> **Pastas por funcionalidade** é organizar o projeto pelo que a pessoa faz nele, como acervo, empréstimo e conta. A alternativa é a organização **por tipo**, em que todas as telas ficam em uma pasta, todos os modelos em outra, e assim por diante.

> [!analogia] Armário por pessoa
>
> Imagine a família que guarda **todas as meias** em uma gaveta e **todas as camisas** em outra. Para vestir uma criança, abrem-se cinco gavetas. Na outra casa, cada pessoa tem um armário com meia, camisa e casaco. Para a mala da viagem, abre-se **um**. Toalha e lençol, que são de todos, ficam no corredor.

```animacao
armario-de-cada-um-fl
```

## A mesma mudança, nas duas arrumações

Pedido: “mostrar a editora no empréstimo”. Por tipo, os arquivos estão assim:

```arvore
lib/
├── models/          # acervo, conta, emprestimo, evento, multa...
├── repositories/    # idem
├── screens/         # idem
├── services/        # idem
└── widgets/         # tudo que sobrou
```

Mexe-se em `models`, `repositories`, `screens` e `widgets`. São quatro pastas, cada uma com vinte arquivos que não têm nada a ver com o pedido. Por funcionalidade:

```arvore
lib/
├── acervo/
├── conta/
├── emprestimo/
│   ├── emprestimo.dart       # a porta
│   ├── dominio/
│   ├── aplicacao/
│   ├── dados/
│   └── tela/
├── nucleo/                   # cliente de rede, tema, erros
└── main.dart
```

O pedido inteiro cabe em `emprestimo/`. Quem revisa vê uma pasta. Quem chega na equipe abre `lib/` e lê **o que o aplicativo faz**, e não quais padrões ele usa.

## Quantas camadas dentro?

Só as que a funcionalidade precisa. Uma tela de “sobre” é um arquivo. Um acervo que só lista tem `dados/` e `tela/`. As quatro aparecem quando há regra de verdade.

```arvore
lib/
├── sobre/
│   └── tela_sobre.dart
├── acervo/
│   ├── acervo.dart
│   ├── livros.dart
│   └── tela_do_acervo.dart
└── emprestimo/
    ├── emprestimo.dart
    ├── dominio/
    ├── aplicacao/
    ├── dados/
    └── tela/
```

Pasta com um arquivo só, dentro de pasta com um arquivo só, é caminho sem paisagem.

## A porta da funcionalidade

A tela do acervo quer um botão “pegar emprestado”. Se ela importar `emprestimo/dados/emprestimos_drift.dart`, nenhuma arrumação dura. Por isso cada pasta tem **um arquivo de entrada**, que diz o que é público:

```dart lib/emprestimo/emprestimo.dart
/// O que as outras funcionalidades podem usar.
library;

export 'aplicacao/emprestar_livro.dart' show EmprestarLivro, ResultadoDoEmprestimo;
export 'tela/botao_emprestar.dart' show BotaoEmprestar;
```

O `show` é de propósito. Exportar tudo abre a janela que a porta deveria fechar. Dentro da própria pasta, os arquivos se importam direto, com caminho relativo, e **não** passam pela porta.

## A regra e o vigia

São três linhas de combinado:

1. De uma funcionalidade para outra, só pela **porta**.
2. `nucleo` não importa **ninguém**.
3. Sem **ida e volta**: se o empréstimo usa o acervo, o acervo não usa o empréstimo.

A terceira é a que ninguém percebe quebrar. Este teste lê os imports e confere as três:

```dart test/pastas_test.dart
import 'dart:io';

final _import = RegExp(r'''^(?:import|export)\s+['"]([^'"]+)['"]''', multiLine: true);

({List<String> erros, Map<String, Set<String>> usa}) conferir(Directory lib) {
  final erros = <String>[];
  final usa = <String, Set<String>>{};

  for (final arquivo in lib.listSync(recursive: true).whereType<File>()) {
    final caminho = arquivo.path.substring(lib.path.length + 1);
    if (!caminho.endsWith('.dart') || !caminho.contains('/')) continue;
    final minha = caminho.split('/').first;

    for (final achado in _import.allMatches(arquivo.readAsStringSync())) {
      final alvo = _caminhoNoProjeto(achado.group(1)!, caminho);
      if (alvo == null) continue;
      final outra = alvo.split('/').first;
      if (outra == minha) continue;

      usa.putIfAbsent(minha, () => {}).add(outra);
      if (minha == 'nucleo') erros.add('$caminho: o núcleo não importa $outra');
      if (outra != 'nucleo' && alvo != '$outra/$outra.dart') {
        erros.add('$caminho: entre pela porta, $outra/$outra.dart');
      }
    }
  }

  for (final MapEntry(key: a, value: destinos) in usa.entries) {
    for (final b in destinos) {
      if (a.compareTo(b) < 0 && (usa[b]?.contains(a) ?? false)) erros.add('ida e volta: $a e $b');
    }
  }
  return (erros: erros..sort(), usa: usa);
}

/// `../../acervo/acervo.dart` vira `acervo/acervo.dart`. Nulo: é de fora.
String? _caminhoNoProjeto(String alvo, String de) {
  if (alvo.startsWith('package:sebinho/')) return alvo.substring('package:sebinho/'.length);
  if (alvo.contains(':')) return null;
  return Uri.parse('/$de').resolve(alvo).path.substring(1);
}
```

```dart
import 'dart:io';

import 'pastas_test.dart';

void main() {
  final lib = Directory.systemTemp.createTempSync('sebinho');
  final arquivos = {
    'acervo/tela/tela_do_livro.dart': "import '../../emprestimo/emprestimo.dart';",
    'emprestimo/dados/emprestimos_drift.dart': "import '../../acervo/dados/livros_drift.dart';",
    'nucleo/tema.dart': "import 'package:sebinho/conta/conta.dart';",
    'conta/tela/tela_da_conta.dart': "import '../../nucleo/tema.dart';",
  };
  arquivos.forEach((nome, texto) => File('${lib.path}/$nome')
    ..createSync(recursive: true)
    ..writeAsStringSync(texto));

  final (:erros, :usa) = conferir(lib);
  for (final de in usa.keys.toList()..sort()) {
    print('$de usa ${usa[de]!.join(', ')}');
  }
  print('---');
  erros.forEach(print);
  lib.deleteSync(recursive: true);
}
```

```text
acervo usa emprestimo
conta usa nucleo
emprestimo usa acervo
nucleo usa conta
---
emprestimo/dados/emprestimos_drift.dart: entre pela porta, acervo/acervo.dart
ida e volta: acervo e emprestimo
ida e volta: conta e nucleo
nucleo/tema.dart: o núcleo não importa conta
```

As primeiras linhas são o **mapa** do projeto, e valem tanto quanto os erros. Um projeto saudável tem um desenho que cabe na cabeça.

## Desfazer a ida e volta

O livro mostra o botão de emprestar, e o empréstimo mostra o título do livro. Um precisa do outro. Três saídas, da mais comum para a mais rara:

- **Quem junta é outro.** A tela do livro recebe um espaço, `acoes`, e quem monta as rotas coloca ali o `BotaoEmprestar`. O acervo deixa de conhecer o empréstimo.
- **Descer o que é comum.** Se os dois precisam só do código e do título, um `ResumoDoLivro` vai para o `nucleo`.
- **São a mesma coisa.** Se mudam sempre juntas, juntem as pastas. Dividir demais também é erro.

```dart tela_do_livro.dart
import 'package:material_ui/material_ui.dart';

class TelaDoLivro extends StatelessWidget {
  const TelaDoLivro({super.key, required this.titulo, this.acoes = const []});

  final String titulo;

  /// Quem monta o aplicativo decide o que entra aqui.
  final List<Widget> acoes;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(titulo)),
    bottomNavigationBar: BottomAppBar(child: Row(children: acoes)),
  );
}
```

## O núcleo não é depósito

`utils`, `common` e `shared` viram a gaveta da bagunça em seis meses. Regras simples seguram:

- Só entra o que **três** funcionalidades já usam. Com duas, copie. Cópia é mais barata que uma divisão errada.
- Cada coisa tem um nome: `nucleo/rede`, `nucleo/tema`, `nucleo/erros`. `utils.dart` não é nome.
- Nada que saiba o que é um livro.

## E o guia oficial?

O aplicativo de exemplo do guia de arquitetura do Flutter mistura as duas ideias: a pasta `ui/` é dividida **por funcionalidade**, e `data/` e `domain/`, **por tipo**. O motivo é bom: um repositório costuma servir a várias telas, então não é de nenhuma.

| Projeto | Arrumação que costuma servir |
| --- | --- |
| Até umas dez telas, uma pessoa | A do guia: `ui/` por funcionalidade, `data/` e `domain/` comuns |
| Muitos dados compartilhados entre telas | A do guia |
| Equipes diferentes, funcionalidades independentes | Tudo por funcionalidade, com porta |
| Compilação e testes lentos, equipes grandes | [Vários pacotes](/conceitos/projeto-em-varios-pacotes-no-flutter) |

E a pasta `test/` repete a de `lib/`. Assim, o teste de um arquivo se acha sem procurar.

> [!sim] Mover uma por vez
>
> Crie `lib/emprestimo/`, traga os arquivos dela e pare. O editor ajusta os imports. Na semana seguinte, outra. Não existe o dia da grande arrumação.

> [!nao] Uma pasta por tela
>
> `tela_do_livro/`, `tela_de_editar_livro/`, `tela_da_capa/`. São a mesma funcionalidade, mudam juntas, e agora se importam em círculo.

> [!atencao] Pergunte ao Git
>
> `git log --name-only` mostra que arquivos mudam no mesmo commit. Se dois vivem em pastas opostas e sempre aparecem juntos, a arrumação está contrariando o trabalho.
