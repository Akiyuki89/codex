> [!definicao]
>
> Um projeto Flutter é uma **pasta** com lugares combinados. O seu código fica em **`lib`**. As pastas com nome de sistema guardam a **casca** de cada um. Alguns arquivos na raiz contam ao Flutter o que é o projeto.

> [!analogia] A mochila escolar
>
> Caderno no bolso grande, lápis no da frente, garrafa na lateral. Você acha tudo no escuro, porque cada coisa tem **o seu bolso**. Dá para jogar tudo no bolso grande? Dá. No dia da prova, você procura a caneta por dez minutos.

```animacao
mochila-com-bolsos-fl
```

## O que nasce com o projeto

```arvore
sebinho/
├── lib/  # o seu código
│   └── main.dart  # onde tudo começa
├── test/  # os testes
├── android/  # a casca do Android
├── ios/  # a casca do iPhone
├── web/  # a página que carrega o aplicativo
├── pubspec.yaml  # nome, versão, pacotes, imagens
├── pubspec.lock  # a versão exata de cada pacote
├── analysis_options.yaml  # regras de estilo
├── .dart_tool/  # anotações internas do Dart
└── build/  # o que foi montado
```

Quer só alguns sistemas? `flutter create --platforms=android,ios sebinho`. Esqueceu um? Dentro da pasta, `flutter create --platforms=web .` acrescenta o que falta sem apagar o seu código.

## De quem é cada pasta

| Pasta | Quem mexe | Vai para o Git? |
| --- | --- | --- |
| `lib`, `test` | Você, todo dia | Sim |
| `pubspec.yaml`, `analysis_options.yaml` | Você, às vezes | Sim |
| `pubspec.lock` | A ferramenta | **Sim**, em aplicativo |
| `android`, `ios`, `web` | Você, raramente | Sim |
| `build`, `.dart_tool` | Só a ferramenta | Não |

O `.gitignore`, criado junto, já deixa as duas últimas de fora.

## A casca de cada sistema

As pastas `android` e `ios` são **projetos de verdade** daquele sistema. Eles abrem uma janela vazia e entregam ao Flutter. Você entra ali para:

- mudar o **nome** embaixo do ícone e o próprio ícone;
- pedir **permissão** de câmera ou localização;
- configurar a **assinatura** para a loja;
- escrever um pedaço em Kotlin ou Swift, se precisar.

| Quero mudar | Android | iPhone |
| --- | --- | --- |
| Permissões e nome | `android/app/src/main/AndroidManifest.xml` | `ios/Runner/Info.plist` |
| Código nativo | `android/app/src/main/kotlin/` | `ios/Runner/AppDelegate.swift` |
| Versões e assinatura | `android/app/build.gradle.kts` | No Xcode, abrindo `ios/Runner.xcworkspace` |

## Dentro de lib, a casa é sua

O Flutter só exige o `main.dart`. O resto você organiza. Para começar, basta separar **telas**, **dados** e **peças**:

```arvore
lib/
├── main.dart  # liga o aplicativo
├── livros/  # tudo sobre livros
│   ├── livro.dart  # o que é um livro
│   ├── estante.dart  # a tela com a lista
│   └── cartao_do_livro.dart  # uma peça da lista
└── emprestimos/  # tudo sobre empréstimos
    ├── emprestimo.dart
    └── meus_emprestimos.dart
```

Aqui a divisão é por **assunto**. Quando alguém pede “muda o empréstimo”, você abre uma pasta só. Para projetos grandes, veja [pastas por funcionalidade](/conceitos/pastas-por-funcionalidade-no-flutter).

Os nomes de arquivo usam minúsculas e `_`: `cartao_do_livro.dart`. É a [convenção do Dart](/conceitos/convencoes-e-analise-de-codigo-no-flutter).

## Onde vão as imagens

Em uma pasta criada por você, em geral `assets/`, na raiz. **E** é preciso declará-la no `pubspec.yaml`. Sem isso, o arquivo está no disco, mas não entra no aplicativo.

> [!sim] Projeto esquisito? Limpe
>
> `flutter clean` apaga `build` e `.dart_tool`. Depois, `flutter pub get` e rode de novo. Resolve boa parte dos erros que surgem “do nada” após uma troca de versão.

> [!nao] Editar arquivo gerado
>
> Arquivos como `GeneratedPluginRegistrant` são reescritos pela ferramenta. A sua mudança some na próxima montagem, sem aviso.

> [!atencao] O nome do pacote é para sempre
>
> `flutter create --org br.com.sebinho sebinho` define o identificador `br.com.sebinho.sebinho`. Nas lojas, ele é o documento do aplicativo e **não muda** depois da publicação. Quem não usa o `--org` recebe `com.example`, que a Google Play recusa. Decida antes de criar o projeto.
