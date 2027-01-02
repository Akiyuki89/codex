> [!definicao]
>
> **Gama** é a curva que liga o número gravado em uma imagem à quantidade de luz. Ela não é uma linha reta. **HDR** (*high dynamic range*) é trabalhar com luzes muito mais fortes do que o branco da tela. Juntas, elas explicam por que a mesma cena pode ficar lavada, escura demais ou certa.

> [!analogia] Uma vela no quarto escuro
>
> No quarto escuro, acenda **uma vela**: que diferença. Acenda a **segunda**: clareou bem. Agora imagine cem velas acesas. A número 101 não muda nada que se veja. O olho compara, ele não conta. Por isso as imagens gastam mais números com os escuros, onde o olho percebe cada passo.

```animacao
vela-no-quarto-cpp
```

## Metade não é metade

O formato comum, o **sRGB**, usa uma curva. O valor 0 é nenhuma luz, o 255 é toda, e no meio:

```cpp gama.cpp
#include <cmath>
#include <print>

float paraLinear(int v) {                          // do arquivo para a luz
  float c = v / 255.0f;
  return c <= 0.04045f ? c / 12.92f : std::pow((c + 0.055f) / 1.055f, 2.4f);
}
int paraTela(float l) {                            // da luz para o arquivo
  float c = l <= 0.0031308f ? l * 12.92f : 1.055f * std::pow(l, 1 / 2.4f) - 0.055f;
  return int(c * 255 + 0.5f);
}

int main() {
  for (int v : {0, 64, 128, 188, 255}) std::println("valor {:>3}: {:>5.1f}% da luz", v, paraLinear(v) * 100);

  std::println("\nmisturar preto e branco meio a meio");
  std::println("  direto nos números: {}", (0 + 255) / 2);
  std::println("  pela luz:           {}", paraTela((paraLinear(0) + paraLinear(255)) / 2));

  std::println("\nduas lâmpadas iguais, de valor 100 cada");
  std::println("  somando os números: {}", 100 + 100);
  std::println("  somando a luz:      {}", paraTela(paraLinear(100) + paraLinear(100)));
}
```

```bash
g++ -std=c++23 -Wall -Wextra gama.cpp -o gama && ./gama
```

```text saída
valor   0:   0.0% da luz
valor  64:   5.1% da luz
valor 128:  21.6% da luz
valor 188:  50.3% da luz
valor 255: 100.0% da luz

misturar preto e branco meio a meio
  direto nos números: 127
  pela luz:           188

duas lâmpadas iguais, de valor 100 cada
  somando os números: 200
  somando a luz:      138
```

O **128**, que parece o meio, é pouco mais de um quinto da luz. Uma listra fina de preto e branco, vista de longe, parece um cinza 188, e não 127. Quem reduz imagens pela conta direta escurece tudo.

A segunda lâmpada também mostra o erro. Somando os números, a parede estoura cedo demais, com manchas quase brancas.

## O caminho certo

**Da imagem até a tela**

```fluxo
Ler a textura de cor | Converte de sRGB para linear
Somar luzes, misturar, borrar | Tudo em linear
Encaixar na tela | Tone mapping
Gravar | Converte de linear para sRGB
```

A placa faz as duas conversões de graça, se você pedir:

```cpp
glTexImage2D(GL_TEXTURE_2D, 0, GL_SRGB8_ALPHA8, l, a, 0, GL_RGBA, GL_UNSIGNED_BYTE, dados);  // textura de cor
glEnable(GL_FRAMEBUFFER_SRGB);                                                               // na hora de gravar
```

| Imagem | Formato |
| --- | --- |
| Cor do objeto, interface, fotos | sRGB |
| Normal, rugosidade, metal, altura | Linear: são medidas, e não cores |

| O que se vê | O que houve |
| --- | --- |
| Tudo escuro, sombras pretas | Faltou a conversão no fim |
| Tudo lavado, sem contraste | Converteu duas vezes |
| Relevo estranho | O normal map foi lido como sRGB |

## Luz acima do branco

O sol é milhares de vezes mais forte do que uma parede na sombra. Se a imagem só guarda de 0 a 1, tudo que passa de 1 é cortado, e uma nuvem com detalhes vira um borrão branco.

No **HDR**, o quadro é pintado em uma imagem de ponto flutuante (`GL_RGBA16F`), em que 7,3 é um valor válido. No fim, uma curva encaixa tudo na tela. Ela se chama **tone mapping**:

```cpp tons.cpp
#include <algorithm>
#include <print>

float cortar(float l) { return std::min(l, 1.0f); }
float reinhard(float l) { return l / (1 + l); }
float filme(float l) {                                  // curva próxima à do cinema, ajuste de Krzysztof Narkowicz
  return std::clamp(l * (2.51f * l + 0.03f) / (l * (2.43f * l + 0.59f) + 0.14f), 0.0f, 1.0f);
}

int main() {
  std::println("   luz | cortar | Reinhard | filme");
  for (float l : {0.1f, 0.5f, 1.0f, 2.0f, 4.0f, 16.0f})
    std::println("{:>6} | {:>6.2f} | {:>8.2f} | {:>5.2f}", l, cortar(l), reinhard(l), filme(l));
}
```

```bash
g++ -std=c++23 -Wall -Wextra tons.cpp -o tons && ./tons
```

```text saída
   luz | cortar | Reinhard | filme
   0.1 |   0.10 |     0.09 |  0.13
   0.5 |   0.50 |     0.33 |  0.62
     1 |   1.00 |     0.50 |  0.80
     2 |   1.00 |     0.67 |  0.91
     4 |   1.00 |     0.80 |  0.97
    16 |   1.00 |     0.94 |  1.00
```

Cortando, a luz 1 e a luz 16 são o mesmo branco. Com uma curva, ainda dá para ver a diferença entre a lâmpada e a parede perto dela.

Antes da curva entra a **exposição**, um número que multiplica tudo, como a abertura de uma câmera. Jogos ajustam esse número aos poucos: ao sair da caverna, a tela fica clara demais e se acalma em um segundo, como os seus olhos.

## HDR da televisão

A palavra tem dois usos. O de cima é sobre **como o jogo calcula**, e vale em qualquer tela. O outro é sobre **telas** que mostram brilhos acima do branco comum. Para elas, o jogo troca a última curva e o formato de saída. Calcular em HDR é o primeiro passo para as duas coisas.

Cor como assunto, com matiz e saturação, está em [Cor e espaço de cor](/conceitos/cor-e-espaco-de-cor).

> [!atencao] Consertar com a luz
>
> Quando falta a conversão do fim, a cena fica escura, e a reação natural é aumentar as luzes. Semanas depois, alguém acha o erro, liga a conversão, e **todas** as fases ficam estouradas. Acerte gama e tone mapping antes de ajustar a primeira lâmpada.
