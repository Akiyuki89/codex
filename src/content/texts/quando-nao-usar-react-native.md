> [!definicao]
>
> Saber **quando não usar** é escolher pela forma do problema. O React Native é bom em **telas ligadas a dados**. Quanto mais o seu aplicativo se afasta disso, menos ele ajuda e mais você trabalha contra ele.

> [!analogia] A bicicleta na estrada
>
> A bicicleta é ótima para a padaria, a escola e o parque. Para levar a geladeira, chame um frete. Para atravessar o estado, vá de ônibus. Ninguém diz que a bicicleta é ruim: ela foi feita para **outro trajeto**. O erro é descobrir isso no meio da rodovia, com a geladeira nas costas.

```animacao
bicicleta-na-estrada-rn
```

## Talvez nem seja um aplicativo

A primeira pergunta vem antes da tecnologia. Instalar custa: a pessoa vai à loja, espera, dá espaço no celular. Ela só faz isso por algo que vai **usar de novo**.

- O cardápio de uma barraca, visto uma vez? Um **site** com um QR Code na mesa.
- Um formulário por ano? **Site.**
- Encomendar toda semana, com aviso de “está pronto” e funcionando no meio da feira sem sinal? Aí sim, **aplicativo**.

## Casos em que ele atrapalha

| O aplicativo é… | O que pesa | Caminho melhor |
| --- | --- | --- |
| Um jogo com física e 3D | Cada quadro é redesenhado inteiro, 60 vezes por segundo | Unity, Godot, Unreal |
| Editor de vídeo, filtro ao vivo na câmera | Contas enormes sobre cada imagem | Nativo |
| Instrumento musical, afinador | O som não pode atrasar | Nativo, nessa parte |
| Só para relógio, TV ou carro | As peças são outras, e o apoio é parcial | Nativo |
| Só para iPhone, com o visual mais novo da Apple | Você paga o preço da segunda plataforma sem usá-la | [SwiftUI](/conceitos/o-que-e-o-swiftui) |
| Um kit que outros aplicativos vão instalar | Ele levaria um motor inteiro de carona | Nativo |

Jogos simples de carta ou palavras cabem bem: são telas ligadas a dados. Para desenho livre em 2D, há o [Skia](/conceitos/skia-no-react-native).

## O preço que ele sempre cobra

Mesmo no caso certo, existe uma conta:

- **Três mundos para entender.** Um erro pode estar no seu JavaScript, no Android ou no iPhone. Alguém do time precisa ter coragem de abrir os dois últimos.
- **Atualizações frequentes.** O Expo lança alguns SDKs por ano, e as bibliotecas acompanham. Ficar dois anos parado torna a volta dolorosa.
- **Peso inicial.** O motor e o React Native vão dentro do aplicativo. Um “olá, mundo” nativo é menor.
- **Dependência de bibliotecas.** Se quem mantém a do seu leitor de cartão desiste, o problema é seu.

## Motivos que já não valem

> [!nao] “Não dá para usar recurso nativo”
>
> Dá. Há bibliotecas para quase tudo, e o que faltar vira um [módulo seu](/conceitos/modulos-nativos-com-expo-modules), escrito em Kotlin e Swift, dentro do mesmo projeto.

> [!nao] “É lento”
>
> Uma tela comum roda na mesma cadência da nativa. Quando trava, a causa costuma ser uma [lista sem cuidado](/conceitos/listas-que-nao-travam-no-react-native) ou uma conta pesada na hora errada.

> [!nao] “É só para protótipo”
>
> O Expo monta aplicativos completos para as duas lojas, com código nativo próprio se precisar.

## Dúvida? Separe a parte difícil

Um aplicativo raramente é difícil **inteiro**. Suponha que a Feirinha queira medir o peso das frutas com uma balança sem fio. Só essa conversa com a balança é especial. O catálogo, a sacola e o login continuam sendo telas ligadas a dados.

```ramos
Feirinha
Catálogo, sacola e login: React Native
Conversa com a balança: módulo nativo pequeno
Painel da organização da feira: site
```

> [!sim] Isole a parte especial
>
> Escreva um módulo nativo com uma função clara, `lerPeso()`, e deixe o resto em React Native.

> [!nao] Jogar tudo fora por causa de uma tela
>
> Trocar a tecnologia de trinta telas para acertar uma raramente compensa.

> [!atencao] O sinal de que você errou a escolha
>
> Olhe o histórico do projeto. Se a maior parte das mudanças acontece nas pastas `android` e `ios`, você está escrevendo dois aplicativos nativos com um React Native no meio. Nesse ponto, vale refazer a pergunta.
