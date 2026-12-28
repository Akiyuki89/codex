> [!definicao]
>
> **Geração de código** é deixar um programa escrever a parte repetitiva: ler JSON, comparar objetos, montar consultas. O **`build_runner`** é o programa do Dart que encontra os arquivos de origem, chama os geradores certos e grava o resultado, em geral um arquivo com final `.g.dart`.

> [!analogia] A máquina de macarrão
>
> Fazer talharim com a faca dá certo, e a décima tira sai torta. Na máquina, você ajusta a espessura uma vez, põe a **massa** de um lado e sai igual do outro. Se quiser mais fino, ninguém corrige fio por fio: muda o ajuste e **passa de novo**. E, se a massa estiver ruim, a máquina não salva.

```animacao
maquina-de-macarrao-fl
```

## Por que o Dart faz assim

Outras linguagens olham para os objetos com o programa rodando e descobrem os campos sozinhas. No Flutter isso não existe: o compilador joga fora tudo o que ninguém usa, e um campo lido só por mágica sumiria. Então o trabalho acontece **antes**, e o resultado é Dart comum, que você abre, lê e depura.

**Do seu arquivo ao gerado**

```fluxo
Você escreve livro.dart com uma anotação
O build_runner procura quem cuida dela
O gerador lê a classe e escreve livro.g.dart
O seu arquivo inclui o gerado com part
O compilador vê tudo como um arquivo só
```

## Os comandos

```bash
dart run build_runner build         # uma vez
dart run build_runner watch         # fica de olho e refaz ao salvar
dart run build_runner stop          # encerra um watch esquecido
dart run build_runner build --workspace   # em todos os pacotes
dart run build_runner clean         # esquece o que sabia e recomeça
```

Muitos tutoriais trazem `--delete-conflicting-outputs`. Nas versões atuais ele não existe mais. O 2.17 responde que a opção foi removida e segue em frente.

## Quanto custa

Criamos um projeto com 1.000 arquivos, 200 deles com `@JsonSerializable`, e medimos no Linux, com o `build_runner` 2.17:

| Situação | Tempo |
| --- | --- |
| Do zero | 23 a 24 s |
| Nada mudou | 0,8 s |
| Um arquivo mudou | 0,8 s |

A espera grande é a **primeira**: uma pessoa nova no projeto, ou o servidor de integração, que começa sempre do zero. No dia a dia, o custo some.

Para aliviar a primeira vez:

- **Guarde a pasta `.dart_tool/build`** entre execuções no servidor.
- **Menos gerado.** Uma classe com três campos não precisa de gerador. Um construtor e um `==` se escrevem em um minuto.
- **Diga onde procurar.** Com `generate_for`, o gerador só olha as pastas certas:

```yaml build.yaml
targets:
  $default:
    builders:
      json_serializable:
        generate_for:
          - lib/**/dados/**
        options:
          field_rename: snake
          explicit_to_json: true
```

No nosso projeto de teste, o `generate_for` **não mudou** o tempo de forma visível: os outros 800 arquivos já eram descartados depressa. Ele continua útil para impor a regra de que JSON só mora nos dados. E o bloco `options` evita repetir a mesma configuração em cada anotação.

## O gerado vai para o Git?

As duas respostas são usadas. O que não funciona é não decidir.

| | Vai | Não vai |
| --- | --- | --- |
| Baixou o projeto e abriu | Funciona | Cheio de erros até gerar |
| Revisão de código | Arquivos longos no meio | Limpa |
| Conflitos | Frequentes, e se resolvem gerando de novo | Nenhum |
| Risco | O gerado ficar **velho** | O servidor gastar tempo gerando |

Se vai para o Git, alguém vai mudar a classe e esquecer de gerar. O build confere isso sem gravar nada:

```bash
dart run build_runner build --only-check
```

Mudamos a origem sem gerar, e ele acusou o arquivo e terminou com erro:

```text
E Verify failed due to Incorrect|Missing|Unexpected:

  I lib/regras/emprestimo.prazos.dart
```

Coloque essa linha no servidor. Para esconder os gerados na revisão do GitHub, um `.gitattributes` com `*.g.dart linguist-generated=true` resolve.

## Um gerador seu

Os geradores prontos cobrem JSON, banco, rotas. O seu entra quando há uma **origem que não é código**. No Sebinho, a bibliotecária mantém os prazos em uma planilha:

```text lib/regras/emprestimo.prazos.csv
tipo,dias,renovacoes
livro,14,2
revista,7,0
quadrinho,7,1
```

Copiar isso à mão para o Dart garante que um dia os dois vão discordar. O gerador lê o arquivo e escreve um `enum`:

```dart lib/gerador_de_prazos.dart
import 'dart:async';

import 'package:build/build.dart';

/// O build_runner procura esta função pelo nome.
Builder geradorDePrazos(BuilderOptions opcoes) => _GeradorDePrazos();

class _GeradorDePrazos implements Builder {
  @override
  Map<String, List<String>> get buildExtensions => const {
    '.prazos.csv': ['.prazos.dart'],
  };

  @override
  Future<void> build(BuildStep passo) async {
    final linhas = (await passo.readAsString(passo.inputId)).trim().split('\n').skip(1);
    final itens = <String>[];

    for (final (i, linha) in linhas.indexed) {
      final campos = linha.split(',').map((c) => c.trim()).toList();
      final dias = campos.length == 3 ? int.tryParse(campos[1]) : null;
      final renovacoes = campos.length == 3 ? int.tryParse(campos[2]) : null;
      if (dias == null || dias <= 0 || renovacoes == null) {
        // Para o build com a linha certa. Ninguém descobre em produção.
        throw FormatException('${passo.inputId.path}, linha ${i + 2}: "$linha"');
      }
      itens.add('  ${campos.first}(dias: $dias, renovacoes: $renovacoes)');
    }

    final texto = StringBuffer()
      ..writeln('// Gerado de ${passo.inputId.pathSegments.last}. Não edite.')
      ..writeln()
      ..writeln('enum Prazo {')
      ..writeln('${itens.join(',\n')};')
      ..writeln()
      ..writeln('  const Prazo({required this.dias, required this.renovacoes});')
      ..writeln('  final int dias;')
      ..writeln('  final int renovacoes;')
      ..writeln('}');
    await passo.writeAsString(passo.inputId.changeExtension('.dart'), '$texto');
  }
}
```

O `build.yaml` apresenta o gerador ao `build_runner`:

```yaml build.yaml
builders:
  prazos:
    import: "package:gerador/gerador_de_prazos.dart"
    builder_factories: ["geradorDePrazos"]
    build_extensions: {".prazos.csv": [".prazos.dart"]}
    auto_apply: root_package
    build_to: source
```

- **`build_extensions`** diz que final de nome entra e qual sai. O `build_runner` usa isso para saber o que refazer.
- **`build_to: source`** grava ao lado da origem. Sem ele, o arquivo fica em uma pasta escondida.
- **`auto_apply: root_package`** liga o gerador neste pacote. Para servir a outros que dependam dele, use `dependents`.

O que saiu:

```dart lib/regras/emprestimo.prazos.dart
// Gerado de emprestimo.prazos.csv. Não edite.

enum Prazo {
  livro(dias: 14, renovacoes: 2),
  revista(dias: 7, renovacoes: 0),
  quadrinho(dias: 7, renovacoes: 1);

  const Prazo({required this.dias, required this.renovacoes});
  final int dias;
  final int renovacoes;
}
```

E, quando alguém escreveu “sete” no lugar do número, o build parou:

```text
E gerador:prazos on lib/regras/emprestimo.prazos.csv:
  FormatException: lib/regras/emprestimo.prazos.csv, linha 3: "revista,sete,0"
```

Compare com ler a planilha **no aplicativo**: o erro apareceria no celular de alguém. Aqui ele aparece na mesa de quem digitou.

Quando a origem é uma **classe Dart** com anotação, o pacote `source_gen` cuida da parte difícil. Ele entrega a classe já lida, com campos e tipos, e você só escreve o texto.

## Antes de gerar

- Um `enum`, uma extensão ou uma função genérica resolve? Prefira.
- São **mais de dez** repetições? Menos que isso, escreva.
- O gerador está em dia? Ele depende do `analyzer`, e um parado prende o projeto em um Dart antigo.

> [!sim] Origem pequena, gerado previsível
>
> Quem abre o `.g.dart` entende o que vê. O gerador escreve o código que você escreveria, só que sem cansar.

> [!nao] Consertar o gerado à mão
>
> A correção funciona até o próximo `build`, que apaga tudo sem avisar. Mude a origem, as opções ou o gerador.

> [!atencao] Trocou de ramo no Git?
>
> Os gerados do outro ramo podem não combinar com as suas classes. Um `build` resolve em um segundo. Deixe o `watch` ligado enquanto trabalha com modelos, e o `stop` à mão para o esquecido.
