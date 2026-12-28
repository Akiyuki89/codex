> [!definicao]
>
> **Workspace** é o recurso do Dart que resolve as dependências de **vários pacotes de uma vez**, em vez de cada um ter a sua lista de versões. **Melos** é uma ferramenta que roda comandos em todos eles, escolhe só os que mudaram e cuida dos números de versão.

> [!analogia] A fanfarra
>
> Cada naipe ensaia bem sozinho. Na rua, se cada um seguir o próprio relógio, a música desanda em três compassos. A fanfarra combina **um andamento** para todos, e um **regente** dá a entrada: agora os metais, agora todo mundo. O regente não toca nada. Sem ele, dez pessoas ainda se entendem. Cem, não.

```animacao
fanfarra-e-regente-fl
```

## Sem workspace

Quatro pacotes, quatro `flutter pub get`, quatro `pubspec.lock`. Um usa o `http` 1.6, o outro o 1.7, e a diferença aparece quando os dois se encontram no aplicativo. O editor abre quatro análises e gasta memória com cada uma.

## Com workspace

Duas mudanças. Na raiz, um `pubspec.yaml` que lista os membros:

```yaml pubspec.yaml
name: sebinho_oficina
publish_to: none
environment:
  sdk: ^3.14.0
workspace:
  - apps/*
  - pacotes/*
```

Em cada membro, uma linha:

```yaml pacotes/emprestimo/pubspec.yaml
name: emprestimo
publish_to: none
environment:
  sdk: ^3.14.0
resolution: workspace
```

Agora, `flutter pub get` em **qualquer** pasta resolve tudo. Sobram um `pubspec.lock` e um `.dart_tool/package_config.json`, ambos na raiz, e os antigos são apagados. O workspace existe desde o Dart 3.6. O asterisco nos caminhos, desde o 3.11.

Entre membros, basta o nome. O Dart usa a pasta ao lado, sem `path:`:

```yaml
dependencies:
  emprestimo:
```

## A primeira surpresa

Montamos esse projeto e o primeiro `pub get` falhou:

```text
Because emprestimo_dados depends on test ^1.34.0 which depends on test_api 0.7.16,
test_api 0.7.16 is required.
So, because sebinho depends on flutter_test from sdk which depends on test_api 0.7.14,
version solving failed.
```

É o preço de **uma versão só para todos**. O `flutter_test` vem com o Flutter e prende o `test_api` em um número exato. O pacote em Dart puro pediu um `test` mais novo do que esse número permite. A saída é deixar o Flutter mandar:

```yaml
dev_dependencies:
  test: any
```

O `any` seria um descuido em um pacote publicado. Aqui é seguro, porque o `pubspec.lock` da raiz fixa a versão de todos. A mesma causa atinge ferramentas de análise e geradores: um que ficou parado em um `analyzer` antigo segura o repositório inteiro.

## Já dá para viver assim

O próprio Dart cuida de muita coisa a partir da raiz:

```bash
flutter pub get                          # tudo
dart analyze                             # todos os pacotes de uma vez
dart format .
dart pub -C pacotes/emprestimo add clock # em um pacote, sem sair da raiz
dart run build_runner build --workspace  # geração de código em todos
```

Falta um comando para testar: `dart test` não atende um pacote com Flutter, e `flutter test` roda no pacote em que você está. É quase sempre aqui que o Melos aparece.

## O Melos

```bash
dart pub add --dev melos
```

Desde a versão 7, ele usa o workspace do Dart, e a configuração mora no `pubspec.yaml` da raiz. Se você encontrar um tutorial com `melos.yaml` e `melos bootstrap` para ligar os pacotes, é de antes disso.

O comando `test` descobre quem usa Flutter e chama o programa certo para cada um:

```bash
dart run melos test
```

```text
$ melos test
  └> dart test
     └> RUNNING (in 3 packages)

  └> flutter test
     └> RUNNING (in 1 packages)

emprestimo: SUCCESS
emprestimo_dados: SUCCESS
nucleo: SUCCESS
sebinho: SUCCESS
```

## Só o que mudou

Aqui está o maior ganho. Mudamos uma linha no `nucleo` e perguntamos quem é afetado:

```bash
dart run melos list --diff=origin/main --include-dependents
```

```text
emprestimo_dados
nucleo
sebinho
```

O `emprestimo` ficou de fora, porque não usa o `nucleo`. O mesmo filtro vale para `test` e `analyze`. No servidor de integração, um pedido que mexe em um pacote de ponta testa um pacote, e não quarenta.

> **Sem o `--include-dependents`, você testa só o `nucleo`.** Ele passa, e o aplicativo quebra. Quem depende de você também mudou.

Outros filtros úteis: `--depends-on=emprestimo`, `--no-flutter` e `--dir-exists=test`.

## Comandos da equipe

```yaml pubspec.yaml
melos:
  scripts:
    testar:mudou:
      description: Testa o que mudou desde a main, e quem depende disso.
      run: dart run melos test --diff=origin/main --include-dependents
    conferir:
      description: O que a integração contínua roda.
      steps:
        - dart run melos format --set-exit-if-changed
        - dart run melos analyze --fatal-infos
        - dart ferramentas/regras_de_pacotes.dart
        - dart run melos test
```

```bash
dart run melos run conferir
```

Os passos param no primeiro que falhar. O mesmo comando roda na sua máquina e no servidor, e acaba a frase “aqui funciona”.

Os passos dizem `dart run melos`, e não `melos`, de propósito. Com o nome curto, a nossa primeira tentativa terminou em `melos: not found`, porque ele só estava no projeto. O nome curto exige instalar o Melos na máquina, com `dart pub global activate`, e aí cada pessoa pode ter uma versão.

## Versões

Se os seus commits seguem o formato `feat(emprestimo): ...`, o Melos calcula os números. Com um `feat` no pacote de regras:

```bash
dart run melos version
```

```text
The following 3 packages will be updated:

Package Name       Current Version   Updated Version   Update Reason
emprestimo         1.0.0             1.1.0             updated with minor changes
sebinho            1.0.0+1           1.0.1+2           dependency was updated
emprestimo_dados   1.0.0             1.0.1             dependency was updated
```

Ele muda os `pubspec.yaml`, escreve os `CHANGELOG.md`, faz o commit e cria as marcas no Git. Isso vale muito para quem **publica** pacotes. Para pacotes internos, com um aplicativo só, a versão que importa é a do aplicativo, e este passo pode esperar.

## Preciso do Melos?

| Situação | Ferramenta |
| --- | --- |
| Dois ou três pacotes | Workspace e um pequeno script |
| Muitos pacotes, integração contínua lenta | Workspace e Melos, pelo `--diff` |
| Pacotes publicados, com registro de mudanças | Melos |
| Aplicativo em outra linguagem no mesmo repositório | Uma ferramenta geral, com o workspace por baixo |

> [!sim] Um comando para conferir tudo
>
> `dart run melos run conferir`, na raiz, igual para todos e igual no servidor. Está no `README`, na primeira linha.

> [!nao] Um pacote que esqueceu a linha
>
> Uma pasta em `pacotes/` sem `resolution: workspace`. O `pub get` de **todo mundo** para com um erro, até alguém completar o `pubspec.yaml` dela.

> [!atencao] Abra a raiz no editor
>
> Com o workspace, abrir a pasta principal faz **uma** análise. Abrir cada pacote em uma janela joga fora metade do ganho.
