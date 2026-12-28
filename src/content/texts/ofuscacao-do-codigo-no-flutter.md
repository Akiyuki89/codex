> [!definicao]
>
> **Ofuscar** é trocar os nomes do programa por outros sem sentido antes de publicar. `calcularMulta` vira `tG`. O programa faz a mesma coisa, e quem tenta entendê-lo de fora perde as pistas que os nomes davam. Para nós continuarmos lendo os erros, a tabela de tradução fica em um **arquivo de símbolos**, fora do aplicativo.

> [!analogia] O diário com apelidos
>
> Uma menina escreve no diário usando **apelidos**: "a Girafa brigou com o Trovão". Quem acha o caderno lê a história inteira e não sabe quem é quem. Ela sabe, porque tem uma **folha com a lista**, guardada em outro lugar. Se perder a folha, em um ano nem ela entende o que escreveu. E se no meio houver a senha do cofre, o apelido não ajuda em nada: a senha está ali, escrita.

```animacao
diario-com-apelidos-fl
```

## Ligar

São duas opções que andam juntas, e só valem em release:

```bash
flutter build appbundle \
  --obfuscate \
  --split-debug-info=simbolos/1.8.0+42
```

O aplicativo sai como sempre. A pasta `simbolos/1.8.0+42` ganha um arquivo para cada tipo de processador. **Guarde-a** com a versão: sem ela, os erros daquela publicação ficam ilegíveis para sempre.

Na web, essas opções não existem. O compilador já encurta todos os nomes por conta própria.

## O que muda dentro do arquivo

Um pedaço do Sebinho, feito para falhar de propósito:

```dart multa.dart
class Emprestimo {
  Emprestimo(this.dias);
  final int dias;
}

int calcularMulta(Emprestimo e) =>
    e.dias > 0 ? e.dias * 50 : throw StateError('empréstimo sem atraso');

void main() => print(calcularMulta(Emprestimo(0)));
```

Compilamos com o `dart compile`, em Linux, e pedimos também o mapa de nomes. São 4.783 trocas em um programa desse tamanho, porque as bibliotecas do Dart entram na conta. Quatro delas:

| Nome original | No programa |
| --- | --- |
| `calcularMulta` | `tG` |
| `Emprestimo` | `Tj` |
| `dias` | `sG` |
| `main` | `main` (é por ele que o programa começa) |

Procurar `calcularMulta` no arquivo comum acha três ocorrências. No ofuscado, nenhuma. Já o texto `empréstimo sem atraso` continua nos dois: **textos não são nomes**.

## O erro que ninguém lê

Este é o relatório do mesmo erro, nas duas versões, sem as linhas internas do Dart:

```text Sem ofuscar
Bad state: empréstimo sem atraso
#0      calcularMulta (multa.dart:7)
#1      main (multa.dart:9)
```

```text Ofuscado, resumido
Bad state: empréstimo sem atraso
build_id: 'f44bb9be1a3253fef5d688bdcf2ecc15'
    #00 abs 000072733433baae virt 0000000000067aae _kDartSnapshotText+0x33aae
    #01 abs 000072733433b83b virt 000000000006783b _kDartSnapshotText+0x3383b
    #02 abs 000072733433bac2 virt 0000000000067ac2 _kDartSnapshotText+0x33ac2
```

Sobraram endereços. O **`build_id`** diz a qual compilação eles pertencem, e só o arquivo de símbolos **daquela** compilação traduz.

O comando oficial recebe o relatório e o arquivo:

```bash
flutter symbolize -i erro.txt -d simbolos/1.8.0+42/app.android-arm64.symbols
```

> [!sim] No Flutter 3.50.4, esse comando falha
>
> Testamos em Linux, e a resposta foi `Cannot locate isolate instructions section in snapshot`. É um defeito conhecido e aberto, que apareceu no 3.47. O Dart mudou o formato do arquivo, e a biblioteca de leitura que vem no Flutter ficou para trás. O arquivo de símbolos está bom, e o caminho a seguir funciona.

A mesma biblioteca, em versão mais nova, lê o relatório direto:

```bash
dart pub global activate native_stack_traces
dart pub global run native_stack_traces:decode translate \
  -i erro.txt -d simbolos/1.8.0+42/app.android-arm64.symbols
```

```text Com a versão 0.7.3
Bad state: empréstimo sem atraso
#0      calcularMulta (multa.dart:7:32)
#1      main (multa.dart:9:22)
```

Sem ofuscar, vinha a linha. Aqui, vem até a coluna. No dia a dia, ninguém faz isso à mão. Os serviços de [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter) recebem os símbolos no momento da publicação e já mostram o erro traduzido. Confira com um erro proposital **antes** de precisar.

## O que quebra

Todo código que trata um nome como **dado** muda de comportamento, e só na versão publicada:

```dart nomes.dart
class LivroUsado {}

enum Situacao { livre, emprestado }

/// Em debug devolve 'livrousado'. Ofuscado, devolve algo como 'xq'.
String tabelaPeloNome(Object o) => o.runtimeType.toString().toLowerCase();

/// Não depende do nome da classe.
String tabelaPeloTipo(Object o) => switch (o) {
  LivroUsado() => 'livros_usados',
  _ => throw ArgumentError('sem tabela para $o'),
};
```

```dart
print(tabelaPeloNome(LivroUsado()));
print(tabelaPeloTipo(LivroUsado()));
print(Situacao.emprestado.name);
```

```text
livrousado
livros_usados
emprestado
```

A primeira linha funcionou aqui, sem ofuscação. É essa a armadilha: o teste passa, e o banco do cliente procura uma tabela que não existe. Os casos comuns:

- `runtimeType.toString()` usado como chave, nome de tabela ou de evento.
- Um pacote que liga nomes de classes a textos do servidor.
- Comparar o texto de um erro com o nome da classe dele.

O **`name` de um enum** é a exceção tranquila: a documentação garante que ele não é trocado.

## O que ela protege, e o que não

| Protege | Não protege |
| --- | --- |
| Os nomes que explicam o seu código | [Chaves e senhas](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-flutter) escritas nele |
| Um pouco do tempo de quem copia | Textos, figuras e endereços do servidor |
| | A regra de negócio, para quem tem paciência |
| | O servidor, que precisa conferir tudo de novo |

A documentação do Flutter diz com todas as letras: ofuscação só renomeia. Ela não cifra nada e não impede a **engenharia reversa**, que é estudar o programa pronto para descobrir como foi feito.

> [!nao] Tratar como proteção principal
>
> Se o desconto só vale porque ninguém descobriu a função `aplicarDesconto`, o problema está no servidor, que aceitou o preço vindo do celular.

## Vale a pena?

Quase sempre: não custa desempenho e ainda diminui um pouco o arquivo. A conta está em [Tamanho do aplicativo](/conceitos/tamanho-do-aplicativo-no-flutter). O preço é a disciplina com os símbolos:

- [ ] A pasta de símbolos tem o número da versão no nome
- [ ] O [CI](/conceitos/ci-cd-para-flutter) a guarda sozinho, em lugar que não se apaga
- [ ] Os símbolos **não** vão junto com o aplicativo nem para um repositório público
- [ ] Um erro proposital, na versão de teste interno, já foi lido até o fim
- [ ] Procuramos por `runtimeType` no projeto
