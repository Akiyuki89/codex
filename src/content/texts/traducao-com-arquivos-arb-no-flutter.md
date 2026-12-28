> [!definicao]
>
> **ARB** (*Application Resource Bundle*) é um arquivo JSON com os textos do aplicativo em um idioma. O comando **`gen-l10n`** do Flutter lê esses arquivos e cria uma classe em que cada texto é uma propriedade ou uma função. A tela pede "o título do acervo", e a classe responde na língua do celular.

> [!analogia] O filme e as legendas
>
> Um filme não é filmado de novo para cada país. As cenas são as mesmas, e a tradução vem em um **arquivo de legendas**: a frase, o momento, a língua. Quem traduz recebe esse arquivo e um recado: "aqui ela está brincando". Sem o recado, a piada vira ofensa. E se faltar a legenda de uma cena, melhor mostrar **a original** do que deixar a tela muda.

```animacao
arquivo-de-legendas-fl
```

## Preparar

```bash
flutter pub add flutter_localizations --sdk=flutter
flutter pub add intl:any
```

No `pubspec.yaml`, uma linha liga a geração automática:

```yaml pubspec.yaml
flutter:
  generate: true
```

E um arquivo `l10n.yaml`, na raiz do projeto, diz onde está cada coisa:

```yaml l10n.yaml
arb-dir: lib/l10n
template-arb-file: app_pt.arb
output-localization-file: app_localizations.dart
nullable-getter: false
preferred-supported-locales: [pt, en]
untranslated-messages-file: faltando.json
```

- O **modelo** (`template`) é o idioma em que o time escreve. Ele tem todos os textos.
- O `nullable-getter: false` dispensa o `!` em cada uso.
- As duas últimas linhas evitam surpresas, e voltamos a elas.

Nomes como **l10n** e **i18n** são abreviações de *localization* e *internationalization*. O número conta as letras do meio.

## Os textos

```json lib/l10n/app_pt.arb
{
  "@@locale": "pt",
  "tituloDoAcervo": "Acervo",
  "@tituloDoAcervo": {
    "description": "Título da tela com todos os livros"
  },
  "ola": "Olá, {nome}!",
  "@ola": {
    "description": "Cumprimento no alto da tela inicial",
    "placeholders": {
      "nome": { "type": "String", "example": "Ana" }
    }
  }
}
```

```json lib/l10n/app_en.arb
{
  "@@locale": "en",
  "tituloDoAcervo": "Collection",
  "ola": "Hi, {nome}!"
}
```

Cada texto tem uma **chave**. A entrada com `@` é o recado para quem traduz, e só existe no modelo. Escreva **onde** o texto aparece. "Acervo" pode ser *collection* ou *stock*, e sem contexto ninguém acerta.

O que está entre chaves é um **espaço reservado**. A frase chega inteira, e cada língua põe o nome onde quiser.

## Usar

O `flutter run` gera as classes. Para gerar sem rodar, `flutter gen-l10n`. Depois, é ligar no `MaterialApp`:

```dart main.dart
import 'package:material_ui/material_ui.dart';
import 'package:sebinho/l10n/app_localizations.dart';

class Sebinho extends StatelessWidget {
  const Sebinho({super.key, this.idioma});

  /// Nulo segue o celular. Um valor vem dos ajustes do aplicativo.
  final Locale? idioma;

  @override
  Widget build(BuildContext context) => MaterialApp(
    localizationsDelegates: AppLocalizations.localizationsDelegates,
    supportedLocales: AppLocalizations.supportedLocales,
    locale: idioma,
    home: const TelaDoAcervo(),
  );
}

class TelaDoAcervo extends StatelessWidget {
  const TelaDoAcervo({super.key});

  @override
  Widget build(BuildContext context) {
    final textos = AppLocalizations.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(textos.tituloDoAcervo)),
      body: Column(
        children: [
          Text(textos.ola('Ana')),
          Text(textos.livrosNaSacola(3)),
        ],
      ),
    );
  }
}
```

O ganho sobre um mapa de textos aparece aqui. `textos.tituloDoAcevo`, com erro de digitação, **não compila**. Nem `ola()` sem o nome.

De brinde, os `localizationsDelegates` traduzem o que é do próprio Flutter: o "Cancelar" do calendário, o "Voltar" lido pelo leitor de tela.

## Plurais não são um if

A tentação é `'$n livro${n == 1 ? '' : 's'}'`. Funciona em português, passa perto em inglês e desaba no resto. O árabe tem **seis** formas. O formato ARB deixa a regra com o idioma:

```json lib/l10n/app_pt.arb
"livrosNaSacola": "{quantos, plural, =0{Sua sacola está vazia} =1{1 livro na sacola} other{{quantos} livros na sacola}}",
"@livrosNaSacola": {
  "description": "Contador da sacola",
  "placeholders": {
    "quantos": { "type": "int" }
  }
}
```

```json lib/l10n/app_ar.arb
"livrosNaSacola": "{quantos, plural, zero{حقيبتك فارغة} one{كتاب واحد} two{كتابان} few{{quantos} كتب} many{{quantos} كتابًا} other{{quantos} كتاب}}"
```

- **`=0`** e **`=1`** valem para aquele número exato.
- **`zero`, `one`, `two`, `few`, `many`** são categorias. Quem decide em qual o número cai é a regra da língua.
- **`other`** é obrigatório: é o caso geral.

Chamamos a mesma função nos três idiomas:

```text
pt: Sua sacola está vazia | 1 livro na sacola | 2 livros na sacola | 5 livros na sacola | 11 livros na sacola
en: Your bag is empty | 1 book in your bag | 2 books in your bag | 5 books in your bag | 11 books in your bag
ar: حقيبتك فارغة | كتاب واحد | كتابان | 5 كتب | 11 كتابًا
```

Repare no árabe: 5 e 11 usam palavras diferentes. Nenhum `if` nosso acertaria isso.

## Escolher por uma palavra

O **`select`** escolhe o texto por um valor. Serve para gênero e para situações:

```json
"situacaoDoLivro": "{situacao, select, livre{Disponível} emprestado{Emprestado} other{Consulte o balcão}}"
```

Combina bem com o `name` de um [enum](/conceitos/enums-em-dart): `textos.situacaoDoLivro(livro.situacao.name)`. A comparação diferencia maiúsculas, e um valor desconhecido cai no `other`.

## Datas e dinheiro no meio da frase

O espaço reservado pode ter **formato**, e cada língua usa o seu:

```json
"devolverAte": "Devolver até {dia}",
"@devolverAte": {
  "placeholders": {
    "dia": { "type": "DateTime", "format": "yMMMd" }
  }
}
```

```text
pt: Devolver até 15 de jan. de 2027
en: Due Jan 15, 2027
ar: Devolver até 15 يناير 2027
```

Olhe a terceira linha. A tradução para o árabe **não foi feita**, e o texto veio em português, o do modelo. O aplicativo não quebra, e a falha passa despercebida. É para isso que serve o `untranslated-messages-file`. Ele lista o que falta:

```json faltando.json
{
  "ar": [
    "situacaoDoLivro",
    "devolverAte"
  ]
}
```

No [CI](/conceitos/ci-cd-para-flutter), um arquivo diferente de `{}` é motivo para barrar a publicação.

Os outros formatos estão em [Datas, moedas e direção do texto](/conceitos/datas-moedas-e-direcao-do-texto-no-flutter).

## O celular em francês

A pessoa usa o celular em francês, e o Sebinho não tem francês. O que ela vê? Sem a linha `preferred-supported-locales`, a lista gerada sai em ordem **alfabética**, e o Flutter usa o **primeiro** da lista. Testamos as duas ordens:

```text
sem a linha: المجموعة
com a linha: Acervo
```

Um francês recebendo árabe, só porque "ar" vem antes no alfabeto. Ponha primeiro o idioma que mais gente entende.

## O que fica fora da tela

- **iPhone.** Os idiomas precisam ser declarados no projeto do Xcode, em *Localizations*. É por ali que a App Store mostra quais existem.
- **Nome do aplicativo e avisos de permissão.** São textos do **sistema**, e ficam nos arquivos do Android e do iPhone.
- **Notificações e e-mails.** Quem escreve é o servidor. Ele precisa saber o idioma da pessoa.
- **Textos do servidor.** Peça um **código** do erro e traduza no aplicativo.

> [!sim] Reserve espaço
>
> O alemão costuma ocupar bem mais que o inglês. Um botão que cabe certinho em português estoura em outra língua. As trocas de [Tamanho de fonte e contraste](/conceitos/tamanho-de-fonte-e-contraste-no-flutter) resolvem os dois problemas de uma vez.

> [!atencao] Comece antes de precisar
>
> Mesmo com um idioma só, vale pôr os textos no ARB. O time revisa todas as frases em um lugar, e o segundo idioma vira trabalho de tradução, e não de programação.
