> [!definicao]
>
> **Nativo** é o aplicativo feito com as ferramentas do dono do sistema: Kotlin no Android, Swift no iPhone. **React Native** e **Flutter** são **multiplataforma**: um código para os dois. O primeiro usa as peças de cada sistema. O segundo traz as suas.

> [!analogia] A mesma aula em duas escolas
>
> Duas escolas querem a mesma aula. Dá para contratar **um professor em cada uma**: é o nativo. Dá para mandar **um professor só**, que usa a lousa e as carteiras de cada escola: é o React Native. Ou um professor que chega com **a própria tela e o próprio projetor**: é o Flutter. A aula sai idêntica nas duas, e ninguém reclama da lousa. Em troca, ele carrega o equipamento.

```animacao
professor-em-duas-escolas-fl
```

## O que muda de verdade

| | Nativo | React Native | Flutter |
| --- | --- | --- | --- |
| Linguagem | [Kotlin](/tecnologias/kotlin) e [Swift](/tecnologias/swift) | TypeScript | Dart |
| Quem desenha o botão | O sistema | O sistema, a pedido do código | O próprio Flutter |
| Quantos códigos | Dois | Um, com ajustes | Um, com ajustes |
| Sistema mudou o visual | Você ganha na hora | Quase sempre ganha | Espera os widgets mudarem |
| Tela idêntica nos dois | Dá trabalho | Dá trabalho | É o normal |
| Já sabe React? | Começa do zero | Começa em casa | A ideia ajuda, a linguagem é nova |

O outro lado da mesa, para quem vem da web, está em [React Native, Flutter ou nativo](/conceitos/react-native-flutter-ou-nativo).

## Um botão, três donos

Imagine o botão “Reservar” do Sebinho.

- **Nativo:** duas pessoas escrevem dois botões, um em cada linguagem.
- **React Native:** o seu código diz “quero um botão”. No iPhone nasce um botão do iPhone, e no Android, um do Android.
- **Flutter:** o seu código diz “quero um botão”, e o Flutter **pinta** um retângulo, um texto e a onda do toque. O sistema nem fica sabendo que aquilo é um botão.

E o leitor de tela, usado por quem não enxerga? O Flutter descreve a tela para ele à parte, com o [Semantics](/conceitos/semantics-e-leitores-de-tela-no-flutter). Os widgets prontos já fazem isso. O que você desenhar do zero precisa ser descrito por você.

## Onde o Flutter se dá bem

- **Visual de marca própria**, igual em todo aparelho.
- **Time pequeno** que precisa entregar nos dois sistemas na mesma semana.
- **Muita animação e desenho**, porque tudo passa pelo mesmo motor.
- **Além do celular**: o mesmo projeto pode virar programa de Windows ou página da web.

## O que ele cobra

- **Aprender Dart.** Quem já programou em Java, Kotlin, Swift ou TypeScript reconhece quase tudo.
- **Seguir o ritmo.** Sai uma versão estável a cada três meses, mais ou menos.
- **Conhecer o vizinho.** Em algum momento você vai abrir a pasta `android` ou a `ios`, por causa de uma permissão ou de uma loja.

## Como decidir

**Perguntas, nesta ordem**

```fluxo
O aplicativo sai em um sistema só, para sempre?
O coração dele é um recurso muito próprio desse sistema?
O time já domina alguma dessas linguagens?
O visual segue o sistema ou uma marca própria?
Quem vai cuidar disso daqui a três anos?
```

Só um sistema e recurso muito próprio: **nativo**. Time que já vive em React: **React Native**. Visual próprio, dois sistemas e vontade de aprender Dart: **Flutter**.

> [!sim] Faça a tela mais difícil primeiro
>
> No Sebinho seria a leitura do código de barras do livro. Dois dias nela, no celular mais fraco que o bairro usa, valem mais que qualquer tabela, inclusive esta.

> [!nao] Escolher pelo gráfico de velocidade
>
> Em telas de lista, formulário e foto, os três chegam lá. Aplicativo lento quase sempre é aplicativo mal escrito.

> [!atencao] Não precisa ser tudo ou nada
>
> Dá para pôr [algumas telas em Flutter dentro de um aplicativo que já existe](/conceitos/colocar-flutter-em-um-aplicativo-que-ja-existe), e também o contrário: [uma tela nativa dentro do Flutter](/conceitos/telas-nativas-dentro-do-flutter), como um mapa. Quem tem um aplicativo grande costuma começar por uma tela só.
