> [!definicao]
>
> Na **realidade virtual** (VR), os óculos tapam o mundo e mostram outro. Na **aumentada** (AR), o mundo continua à vista e ganha objetos do jogo. Nas duas, a cena é desenhada do ponto de vista exato da cabeça, **uma vez para cada olho**.

> [!analogia] Ler no ônibus
>
> Você lê no ônibus e começa a ficar enjoado. Os olhos dizem "estou **parado**, olhando uma página". O ouvido, que sente o balanço, diz "estou **em movimento**". O corpo não gosta de duas versões da mesma história. Nos óculos acontece o contrário: os olhos correm, e o corpo está parado na sala.

```animacao
ler-no-onibus-cpp
```

## Por que dois olhos dão profundidade

Feche um olho, depois o outro: o dedo perto do rosto pula de lugar, e a parede quase não se mexe. O cérebro usa essa diferença para medir distância. Em adultos, os olhos ficam separados, em média, por uns 63 milímetros.

```cpp olhos.cpp
#include <cmath>
#include <numbers>
#include <print>

int main() {
  const double entreOlhos = 0.063;                              // metros
  for (double distancia : {0.3, 1.0, 3.0, 10.0, 50.0}) {
    const double angulo = 2 * std::atan(entreOlhos / 2 / distancia) * 180 / std::numbers::pi;
    std::println("objeto a {:>4.1f} m: os olhos discordam {:>5.2f} graus", distancia, angulo);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra olhos.cpp -o olhos && ./olhos
```

```text saída
objeto a  0.3 m: os olhos discordam 11.99 graus
objeto a  1.0 m: os olhos discordam  3.61 graus
objeto a  3.0 m: os olhos discordam  1.20 graus
objeto a 10.0 m: os olhos discordam  0.36 graus
objeto a 50.0 m: os olhos discordam  0.07 graus
```

Perto, a diferença é enorme; longe, some. Duas consequências: coisas a menos de meio metro cansam a vista, e montanhas ao fundo podem ser uma imagem plana sem ninguém notar.

Para o código, são **duas câmeras**, com [matrizes](/conceitos/camera-e-projecao-em-jogos) diferentes, e as duas precisam sair no mesmo quadro.

## O tempo é mais curto

Óculos comuns trabalham a 72, 90 ou 120 quadros por segundo. Com 90, sobram **11,1 milissegundos** por quadro, para desenhar duas vezes. Alguns truques ajudam:

| Técnica | Ideia |
| --- | --- |
| Multiview | Enviar a cena uma vez e a placa desenhar os dois olhos |
| Foveated rendering | Caprichar só onde a pessoa olha; a borda fica mais grossa |
| Reprojeção | Se o quadro atrasa, girar o anterior conforme a cabeça |
| Cenários enxutos | Menos luzes, menos transparência, menos efeitos de tela |

A reprojeção é uma rede de proteção feita pelo próprio aparelho. Não conte com ela em todo quadro.

## OpenXR: uma língua para vários óculos

O **OpenXR** é um padrão aberto do grupo Khronos, o mesmo do Vulkan e do OpenGL. O jogo fala com ele, e ele fala com os óculos. O quadro segue sempre esta ordem:

```text a ordem de um quadro em OpenXR
xrWaitFrame    espera a hora e diz QUANDO a imagem será vista
xrBeginFrame   começa o quadro
xrLocateViews  onde estará cada olho naquele instante futuro
               (desenhar o olho esquerdo e o direito)
xrEndFrame     entrega as duas imagens
```

A parte nova é o **instante futuro**. A imagem só chega aos olhos alguns milissegundos depois de pronta. O sistema prevê onde a cabeça estará nesse momento, e você desenha para lá.

Os botões também mudam: em vez de "gatilho direito", você declara **ações**, como "pegar" e "pular", e o OpenXR liga cada uma ao controle que a pessoa tem. É a ideia de [Ações no lugar de teclas](/conceitos/acoes-no-lugar-de-teclas).

Experimentar pede óculos ou um simulador. Por isso não há saída para mostrar. Unreal, Unity e Godot já trazem o OpenXR ligado, e quase todo projeto começa por uma delas.

## Conforto é regra de projeto

- **Nunca mexa a câmera sozinho.** Nada de tremor, de cutscene que gira ou de puxão para trás.
- **Ofereça o teletransporte.** Apontar e aparecer no lugar enjoa menos que deslizar.
- **Gire aos pulos**, de 30 ou 45 graus, com opção de giro contínuo para quem aguenta.
- **Escureça as bordas** durante o movimento. Estreitar a visão diminui a sensação de correr.
- **Dê algo parado para olhar**, como a cabine de uma nave.
- **Jogue sentado e em pé.** Nem todos têm espaço ou podem ficar de pé.

Quem programa se acostuma e deixa de sentir. Teste com gente que nunca usou os óculos, em sessões curtas, e pare ao primeiro desconforto.

## E a realidade aumentada?

No celular, ARKit (Apple) e ARCore (Google) usam a câmera para achar o chão e as paredes. Nos óculos com câmeras, o mundo aparece ao fundo (*passthrough*), e o jogo desenha por cima. As dificuldades são outras:

| Pergunta | Por que é difícil |
| --- | --- |
| Onde está a mesa? | A medida treme e melhora com o tempo |
| O Faísca some atrás do sofá? | É preciso conhecer a forma do sofá |
| A luz combina? | A sala muda a cada casa e a cada hora |
| Cabe na sala da pessoa? | Ninguém sabe o tamanho antes |

Imagens da casa das pessoas são dados pessoais. Peça só o que o jogo usa, e processe no próprio aparelho.

> [!atencao] Levar um jogo pronto para a VR
>
> Trocar a câmera e chamar de versão VR costuma dar enjoo e um menu grudado no nariz. O tamanho das coisas, a velocidade, a interface e até a duração da partida precisam ser pensados para os óculos. Comece por uma sala e uma ideia.
