> [!definicao]
>
> Um projeto **em vários pacotes** guarda, no mesmo repositório, um aplicativo e algumas bibliotecas internas, cada uma com o seu `pubspec.yaml`. Nenhuma é publicada. Elas existem para dar **fronteira** às partes do projeto.

> [!analogia] A escola e as salas
>
> Uma turma de vinte alunos cabe em um salão, com música em um canto e ciências no outro. Com quatrocentos, ninguém se ouve. A escola ganha **salas**, cada uma com porta e com a lista do material que usa. O professor de música não atravessa o laboratório. E, quando a sala de artes fecha para pintura, as outras têm aula.

```animacao
escola-com-salas-fl
```

## Pasta ou pacote?

| | Pasta | Pacote |
| --- | --- | --- |
| Criar | Na hora | Um `pubspec.yaml`, um arquivo de entrada |
| Quem pode importar | Qualquer um | Quem o declarar |
| O que é público | Tudo | O que está fora de `lib/src/` |
| Testar sozinho | Não | Sim |
| Outro aplicativo usar | Copiando | Uma linha |
| Atrapalha no dia a dia | Nada | Um pouco: mais arquivos, mais passos |

[Pastas por funcionalidade](/conceitos/pastas-por-funcionalidade-no-flutter) levam um projeto muito longe. O pacote entra quando você quer que a fronteira **não dependa de lembrar**.

## O Sebinho dividido

```arvore
sebinho/
├── pubspec.yaml               # lista os pacotes de dentro
├── apps/
│   ├── sebinho/               # telas, rotas e a montagem
│   └── balcao/                # o aplicativo dos voluntários
└── pacotes/
    ├── nucleo/                # falhas, relógio. Dart puro
    ├── emprestimo/            # regras e contratos. Dart puro
    ├── emprestimo_dados/      # servidor e banco
    └── sebinho_ui/            # cores, botões, cartões
```

Aqui, o que decidiu foi o segundo aplicativo. O do balcão usa as **mesmas regras** com outras telas. Sem os pacotes, seriam duas cópias.

Note o corte entre `emprestimo` e `emprestimo_dados`. O primeiro não conhece rede nem banco, e nem consegue: `http` não está no `pubspec.yaml` dele. É a [regra da dependência](/conceitos/a-regra-da-dependencia-no-flutter) escrita em um arquivo que o compilador lê.

## Um pacote por dentro

```arvore
emprestimo/
├── pubspec.yaml
├── lib/
│   ├── emprestimo.dart        # a porta
│   └── src/                   # daqui para dentro, é particular
│       ├── emprestimo.dart
│       ├── emprestimos.dart
│       └── renovar_emprestimo.dart
└── test/
    └── renovar_test.dart
```

```yaml pacotes/emprestimo/pubspec.yaml
name: emprestimo
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace
dev_dependencies:
  test: any
```

Sem dependências. Este é o objetivo para o pacote de regras.

```dart lib/emprestimo.dart
/// As regras do empréstimo e o que ele precisa do mundo.
library;

export 'src/emprestimo.dart';
export 'src/emprestimos.dart';
export 'src/renovar_emprestimo.dart';
```

O pacote de dados cumpre o contrato e esconde o resto com `show`:

```yaml pacotes/emprestimo_dados/pubspec.yaml
name: emprestimo_dados
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace
dependencies:
  emprestimo:
  http: ^1.7.0
  nucleo:
dev_dependencies:
  test: any
```

```dart lib/emprestimo_dados.dart
/// Empréstimos no servidor da biblioteca.
library;

export 'src/emprestimos_na_api.dart' show EmprestimosNaApi;
```

E o aplicativo junta:

```dart apps/sebinho/lib/main.dart
import 'package:emprestimo/emprestimo.dart';
import 'package:emprestimo_dados/emprestimo_dados.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

void main() {
  final emprestimos = EmprestimosNaApi(
    http.Client(),
    Uri.parse('https://api.exemplo.com.br/emprestimos/'),
  );
  runApp(Sebinho(renovar: RenovarEmprestimo(emprestimos, DateTime.now)));
}
```

O `emprestimo:` sem versão, no `pubspec.yaml`, funciona porque os dois moram no mesmo [workspace](/conceitos/workspaces-do-dart-e-melos).

## O que se ganha, medido

Montamos esse projeto e cronometramos os testes, no Linux, do comando até a resposta:

| Comando | Tempo |
| --- | --- |
| `dart test`, dentro de `emprestimo` | 0,6 s |
| `flutter test`, dentro do aplicativo | 2,0 s |
| Todos os pacotes, um depois do outro | 4,4 s |

São poucos testes, então quase todo o tempo é o de **arrancar**. É essa a diferença: quem mexe na regra tem resposta em meio segundo, porque o Flutter nem entra na conversa. Em um projeto com milhares de testes, o ganho maior é outro: rodar **só os pacotes afetados**.

Há também o que não se mede em segundos. Duas equipes param de brigar pelo mesmo arquivo, e quem chega lê um pacote de cada vez.

> **E a compilação?** Dividir em pacotes não faz o aplicativo compilar mais rápido por si só. O Dart compila o programa inteiro para gerar a versão final. O que acelera é o teste e a análise do pedaço em que você está.

## Por onde cortar

Pelo que **muda junto** e por quem **cuida**. Uma ordem que costuma funcionar:

1. **As regras**, em Dart puro. É o corte mais fácil e o que mais ensina.
2. **Os componentes visuais**, quando há dois aplicativos. Veja [uma biblioteca de componentes](/conceitos/uma-biblioteca-de-componentes-no-flutter).
3. **Uma funcionalidade inteira**, se ela tem equipe própria ou se vai sair do ar um dia.
4. **O resto fica no aplicativo.** Não há prêmio por esvaziá-lo.

Cortes ruins também têm cara: um pacote `models` com todos os modelos, um `utils`, um por tela. Eles são usados por todos e mudam toda hora, então toda mudança mexe em todos.

## O que fica mais difícil

- **Mover código** entre pacotes exige mexer em dois `pubspec.yaml` e na porta.
- **Recursos** como imagem e fonte passam a ter o nome do pacote no caminho: `AssetImage('capas/vazia.png', package: 'sebinho_ui')`.
- **Traduções** se espalham. O comum é cada funcionalidade ter as suas, ou todas ficarem em um pacote só.
- **Geração de código** roda por pacote. Veja [build_runner](/conceitos/geracao-de-codigo-com-build-runner-no-flutter).
- **Todo mundo na mesma versão** de cada dependência. É bom, até o dia em que um pacote antigo segura os outros.

## Quando não dividir

Uma pessoa, um aplicativo, vinte telas: pastas bastam. O preço dos pacotes é pago todo dia, e o benefício só aparece com **mais gente** ou **mais de um aplicativo**.

O melhor sinal de que está na hora é o teste de pastas acusar sempre o mesmo tipo de invasão. Se o combinado não segura, troque por uma parede.

> [!sim] Extrair em uma tarde
>
> Pegue `lib/emprestimo/dominio`, mova para um pacote e veja o que não compila. A lista de erros é a lista das dependências que ninguém sabia que existiam.

> [!nao] Vinte pacotes no primeiro dia
>
> Um projeto novo, com `core`, `core_ui`, `core_network`, `domain`, `data`. Os cortes foram feitos sem saber o que muda junto, e mudar de ideia agora custa caro.

> [!atencao] Um pacote para o teste
>
> Os objetos de mentira e os dados de exemplo podem morar em um pacote `emprestimo_teste`, que os outros usam em `dev_dependencies`. Cada equipe para de reescrever o seu `EmprestimosNaMemoria`.
