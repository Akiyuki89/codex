> [!definicao]
>
> **Nativo** é o aplicativo escrito com as ferramentas do dono do sistema: Kotlin no Android, Swift no iPhone. **Multiplataforma** é um código só para os dois. React Native e Flutter são multiplataforma, e chegam lá por caminhos opostos.

> [!analogia] Mobiliar a casa em duas cidades
>
> Você tem uma casa na serra e outra na praia. Pode contratar **um marceneiro em cada uma**, que conhece a madeira e o clima do lugar: é o nativo. Pode mandar **a mesma planta** para os dois marceneiros, que constroem com o material de lá: é o React Native. Ou pode fabricar os móveis num galpão e **levar prontos**, idênticos, para as duas: é o Flutter.

```animacao
mobiliar-duas-casas-rn
```

## Os quatro caminhos

| | Linguagem | Quem desenha a tela | Quantos códigos |
| --- | --- | --- | --- |
| Nativo | [Kotlin](/tecnologias/kotlin) e [Swift](/tecnologias/swift) | O sistema | Dois |
| React Native | TypeScript | O sistema, a pedido do seu código | Um, com ajustes |
| [Flutter](/tecnologias/flutter-dart) | Dart | O próprio Flutter, ponto a ponto | Um, com ajustes |
| [Kotlin Multiplatform](/conceitos/kotlin-multiplatform) | Kotlin | Você escolhe: nativa em cada sistema, ou compartilhada | A lógica é uma só |

Há ainda o site dentro de um aplicativo (Capacitor e parecidos). Serve quando o site já existe e a loja é só uma vitrine.

## O que se sente na prática

**Aparência.** No React Native, o campo de texto do iPhone é o campo do iPhone. Quando a Apple muda o visual do sistema, ele muda junto. No Flutter, a tela sai **igual** nos dois, porque ele mesmo a pinta. Isso é ótimo para uma marca com desenho próprio. Para parecer “da casa” em cada sistema, dá mais trabalho.

**Atualização.** O JavaScript pode ser [trocado pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update), dentro das regras das lojas. O nativo passa pela loja a cada correção. O Flutter também, a menos que você contrate um serviço de fora, como o Shorebird.

**Novidades do sistema.** O nativo as recebe no dia do lançamento. Os outros esperam alguém escrever a ligação, ou você mesmo escreve um [módulo nativo](/conceitos/modulos-nativos-com-expo-modules).

**Gente.** Quem sabe React para web começa no React Native em dias. Dart quase todo mundo aprende do zero, e é uma linguagem pequena. O nativo pede dois conhecimentos, ou duas pessoas.

**Velocidade.** Para telas, listas e formulários, os três chegam lá. A diferença aparece em animação pesada, vídeo processado ao vivo e 3D, ou quando o código foi mal escrito, o que acontece em todos.

## Perguntas, nesta ordem

**Para decidir**

```fluxo
O aplicativo sai em um sistema só?
O coração dele é um recurso muito próprio do sistema?
O time já sabe React, Dart, Kotlin ou Swift?
O visual segue o sistema ou uma marca própria?
Quem vai manter isso daqui a três anos?
```

- Só um sistema, e para sempre? **Nativo.**
- O coração é um relógio, um widget complexo, áudio de baixa demora? **Nativo**, ou nativo nessa parte.
- O time já faz React na web? **React Native.** Vocês dividem linguagem, bibliotecas e até código.
- Visual muito próprio, idêntico em todo lugar, e disposição para aprender Dart? **Flutter.**
- Dois aplicativos nativos já existem, e só a regra se repete? **Kotlin Multiplatform.**

> [!sim] Teste a parte mais arriscada
>
> Antes de escolher, passe dois dias fazendo a tela que mais assusta: o mapa com mil pontos, o leitor de cartão, a impressora da barraca. Ela responde mais do que qualquer comparação pronta.

> [!nao] Escolher por um gráfico de velocidade
>
> Quase todos medem uma tela vazia ou uma conta sem tela. O seu aplicativo não é nenhum dos dois.

## Dá para misturar

A escolha não é um casamento. Um aplicativo nativo pode ter [algumas telas em React Native](/conceitos/colocar-react-native-em-um-aplicativo-que-ja-existe), e um aplicativo React Native pode ter uma tela escrita em SwiftUI ou Jetpack Compose. A Feirinha é React Native: telas, listas, câmera para o QR Code da retirada, e um time que veio da web.

> [!atencao] Cuidado com comparação velha
>
> Até 2024, o React Native mandava mensagens entre o JavaScript e o sistema por uma **ponte** lenta. A [nova arquitetura](/conceitos/da-ponte-antiga-a-nova-arquitetura-no-react-native) acabou com ela, e desde a versão 0.82 é a única que existe. Texto que fala da “ponte” como defeito atual descreve outro React Native.
