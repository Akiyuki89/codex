> [!definicao]
>
> Existem dezenas de **bibliotecas de estado**, e todas resolvem o mesmo: guardar um dado fora do widget e avisar a tela quando ele muda. Elas diferem em **quanto organizam** o projeto, em **quanto você precisa aprender** e no que oferecem pronto para dados que vêm da rede. Não existe a melhor. Existe a que cabe no seu projeto e no seu time.

> [!analogia] Bicicleta, carro e caminhão
>
> Para ir à padaria, **bicicleta**: sai na hora, sem garagem. Para viajar com a família, **carro**. Para uma mudança, **caminhão**: exige carteira própria, e carrega o que os outros não carregam. Ninguém pergunta qual dos três é o melhor. O erro caro é ir à padaria de caminhão todos os dias, e o outro é fazer a mudança de bicicleta, uma cadeira por vez.

```animacao
bicicleta-carro-e-caminhao-fl
```

## O quadro

| Opção | Em uma frase | Pede em troca |
| --- | --- | --- |
| `setState` | O dado mora no widget | Nada |
| `ValueNotifier`, `ChangeNotifier` | Vêm com o Flutter, avisam quem ouve | Descartar à mão e levar o objeto até a tela |
| [Provider](/conceitos/provider-no-flutter) | Leva o objeto até a tela, cria e descarta | O `context` certo |
| [Riverpod](/conceitos/riverpod) | Dados que dependem de dados, com espera e erro prontos | Um vocabulário próprio |
| [Bloc e Cubit](/conceitos/bloc-e-cubit-no-flutter) | Entra um pedido, sai um estado, tudo registrável | Mais arquivos por tela |
| [Signals](/conceitos/signals-no-flutter) | Valores que se recalculam sozinhos | Disciplina: há pouca regra pronta |

As versões que usamos nesta trilha, conferidas no pub.dev em dezembro de 2026: `provider` 6.1.6, `flutter_riverpod` 3.5.0, `flutter_bloc` 9.1.4 e `signals_flutter` 7.1.0.

## O mesmo teste em todas

Uma tela com dois textos: o **nome** e a **quantidade**. Mudamos só a quantidade, cinco vezes, e contamos quantas vezes cada texto foi refeito:

```text
setState               nome: 5   quantidade: 5
ChangeNotifier         nome: 5   quantidade: 5
Provider com select    nome: 0   quantidade: 5
Riverpod com select    nome: 0   quantidade: 5
Bloc com selector      nome: 0   quantidade: 5
Signals                nome: 0   quantidade: 5
```

As quatro bibliotecas deixam a tela ouvir **só um pedaço**, e aí empatam. Três delas precisam que você peça, com `select` ou `selector`. No Signals, cada campo é um valor separado, e o ajuste vem de nascença. Desempenho, portanto, raramente é o critério: em qualquer uma, dá para refazer só o necessário.

## Os critérios que pesam

- **De onde vêm os dados.** Tela que busca, espera, falha e atualiza é onde o Riverpod poupa mais código.
- **Tamanho do time.** Dez pessoas escrevendo do mesmo jeito valem as linhas a mais do Bloc.
- **Rastro.** Precisa saber qual ação levou a qual estado? O Bloc registra cada passagem em um lugar só.
- **O que já existe.** Um projeto em Provider que funciona não precisa de reescrita.
- **Quem mantém.** Biblioteca de estado se espalha por todas as telas. Veja [como avaliar um pacote](/conceitos/escolher-bons-pacotes-no-flutter) antes.

## Um caminho sem arrependimento

**Que veículo pegar?**

```fluxo
O dado é de um widget só: setState ou ValueNotifier
Duas ou três telas dividem um objeto: ChangeNotifier com Provider
Muitas telas com dados de servidor: Riverpod, ou Cubit
Fluxos com muitas ações e exigência de rastro: Bloc
```

Usar duas ao mesmo tempo não é pecado: `setState` convive com todas, e deve. Ruim é ter **duas bibliotecas para a mesma coisa**, cada tela de um jeito.

## O que protege de verdade

A troca de biblioteca só dói se a regra estiver misturada com ela. Se “no máximo três reservas” mora em uma classe Dart comum, qualquer opção da tabela só a chama. Se mora dentro de um `onPressed`, nenhuma salva. O assunto continua em [telas sem regra de negócio](/conceitos/telas-sem-regra-de-negocio-no-flutter).

> [!nao] E o GetX?
>
> Ele ainda aparece em muitos projetos e tutoriais. Junta estado, rotas e injeção em um pacote só, com atalhos que dispensam o `context`. O preço é prender o aplicativo inteiro a uma única dependência. Em projeto novo, prefira peças que dá para trocar.

> [!atencao] Experimente em uma tela
>
> Escreva a mesma tela, com busca, espera e erro, nas duas finalistas. Meia tarde mostra mais que dez comparações, inclusive esta.
