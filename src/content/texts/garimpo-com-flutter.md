> [!definicao]
>
> O Sebinho cresceu. Trinta sebos e bibliotecas do bairro juntaram as prateleiras: **60 mil livros usados**. O **Garimpo** é a parte do aplicativo que procura nesse mar e guarda o achado para você. Livro usado tem uma dificuldade que livro novo não tem: não há “mais um no estoque”. Aquele exemplar é **único**. Se duas pessoas tocarem em “Quero este” no mesmo segundo, só uma pode ouvir “é seu”.

> [!analogia] A dança das cadeiras com uma cadeira só
>
> A música para, e dois correm para a **única cadeira**. Se cada um olhar de longe e pensar “está livre”, os dois se sentam, e a cadeira cai. Funciona melhor quando alguém fica **ao lado da cadeira** e aponta: “você chegou primeiro; você é o próximo”. Todo o projeto cuida de duas coisas: chegar rápido até a cadeira e nunca apontar para dois.

```animacao
danca-de-uma-cadeira-fl
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Volume | Carregar 60 mil livros enche a memória e atrasa a abertura | Um arquivo que se lê **sem abrir tudo** |
| Busca a cada letra | Comparar livro por livro trava o teclado, e “sertao” não acha “Sertão” | Um índice pronto, feito no servidor |
| Disputa | Dois processos olham juntos, veem “livre” e dizem “é seu” duas vezes | Uma decisão por vez, com uma tranca no banco |
| Resposta perdida | O servidor guardou o livro, mas o “ok” sumiu no caminho | O pedido tem número: repetir não pede de novo |
| Arquivo pela metade | O aplicativo morre enquanto grava, e o acervo não abre mais | Gravar ao lado e trocar o nome no fim |

Cada ideia já apareceu na trilha. O desafio é que elas trabalhem **juntas**. Um exemplo: funcionar sem internet ajuda na busca e complica a disputa. Sem rede, ninguém pode prometer um exemplar único. O aplicativo precisa dizer isso com honestidade.

## O caminho de um livro

**Da prateleira ao “é seu”**

```fluxo
O servidor monta o arquivo do acervo, já com o índice
O aparelho baixa uma vez, confere e guarda
Cada letra procura no arquivo guardado | aqui não há rede
“Quero este” vai para o disco, e só depois para a rede
O servidor tranca, olha a fila e decide
A tela mostra “separado para você” ou “há 1 pessoa na sua frente”
```

## O que você vai ver funcionando

Estes números saíram do projeto pronto, em um notebook com Linux (WSL). O [último artigo](/conceitos/garimpo-com-flutter-desempenho-e-entrega) mostra como foram medidos, e o que **não** melhorou.

| Com 60 mil livros | Jeito ingênuo | Garimpo |
| --- | --- | --- |
| Memória para abrir o acervo | 67 MB | 2,6 MB |
| Procurar, a cada letra | 108 ms | 0,02 ms |
| Livros com dois donos, em 2 mil disputas | 1.704 | 0 |
| Linhas montadas ao pular para o fim da lista | todas do caminho | 12 |

## As pastas

```arvore
garimpo/
├── pacotes/
│   ├── regras/  # a fila e a limpeza das palavras
│   ├── acervo/  # o arquivo que se procura sem abrir
│   ├── aplicacao/  # pedir, entregar, atualizar
│   └── dados/  # disco, navegador e rede
├── servidor/  # a central, em Dart, com SQLite
├── app/  # Flutter: celular, web e computador
├── provas/  # caos, mortes e medidas
├── ferramentas/  # quem vigia as camadas
├── analysis_options.yaml
└── pubspec.yaml
```

São sete pacotes em um [workspace do Dart](/conceitos/workspaces-do-dart-e-melos). Só o `app` conhece o Flutter.

## Preparar

Você precisa só do [Flutter instalado](/conceitos/o-primeiro-aplicativo-no-flutter). Crie as pastas e o aplicativo:

```bash
mkdir -p garimpo/pacotes garimpo/ferramentas && cd garimpo
flutter create --empty app
rm app/analysis_options.yaml
```

Na raiz, dois arquivos valem para todos os pacotes:

```yaml pubspec.yaml
name: garimpo
publish_to: none
environment:
  sdk: ^3.14.0

workspace:
  - pacotes/regras
  - pacotes/acervo
  - pacotes/aplicacao
  - pacotes/dados
  - servidor
  - app
  - provas

dev_dependencies:
  lints: ^6.1.0
  yaml: ^3.1.4
```

```yaml analysis_options.yaml
include: package:lints/recommended.yaml

analyzer:
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true
  errors:
    depend_on_referenced_packages: error
    unawaited_futures: error

linter:
  rules:
    - unawaited_futures
    - prefer_const_constructors
    - avoid_dynamic_calls
```

O que olhar:

- **`workspace`** faz os sete pacotes usarem as mesmas versões e se acharem sem caminho escrito à mão.
- **`strict-casts`** e as irmãs proíbem o Dart de adivinhar tipos. Em um projeto que lê bytes e JSON, isso evita muita surpresa.
- **`depend_on_referenced_packages`** virou **erro**. É metade da vigilância das camadas, como mostra o [próximo artigo](/conceitos/garimpo-com-flutter-arquitetura).
- **`unawaited_futures`** também é erro: esquecer um `await` em uma gravação é perder um pedido.

Depois de copiar os arquivos dos próximos artigos:

```bash
flutter pub get
dart analyze
dart run ferramentas/camadas.dart
```

Todo arquivo que o projeto precisa para rodar aparece **inteiro** em algum artigo, com o caminho no alto. Dos testes, mostramos os trechos que ensinam mais.

## A ordem da leitura

1. [Arquitetura](/conceitos/garimpo-com-flutter-arquitetura): sete pacotes e quem pode conhecer quem.
2. [As regras](/conceitos/garimpo-com-flutter-regras): a fila de um livro só.
3. [A busca](/conceitos/garimpo-com-flutter-busca): sessenta mil livros em um piscar.
4. [A disputa](/conceitos/garimpo-com-flutter-disputa): o pedido que não se perde nem se repete.
5. [Segurança](/conceitos/garimpo-com-flutter-seguranca): entrar sem senha e desconfiar de tudo que chega.
6. [A tela](/conceitos/garimpo-com-flutter-tela): montar só o que aparece.
7. [Web e computador](/conceitos/garimpo-com-flutter-web): o mesmo código em três lugares.
8. [Caos, medida e entrega](/conceitos/garimpo-com-flutter-desempenho-e-entrega): provar, medir e publicar.

> [!nao] Prometer antes de saber
>
> Sem internet, é tentador mostrar “Reservado!” e torcer. Quando a rede volta, o livro já era de outro, e a pessoa se sente enganada. O Garimpo diz “Anotado neste aparelho. Ainda não está reservado”. É menos bonito e é verdade.

> [!atencao] Para quem é este projeto
>
> Ele é grande de propósito, para mostrar as peças trabalhando juntas. Com 500 livros, uma lista em JSON e um `contains` bastam, e quase nada daqui se paga. Use cada ideia quando o problema dela aparecer.
