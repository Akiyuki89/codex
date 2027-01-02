> [!definicao]
>
> **Pós-processamento** é tudo que acontece **depois** que a cena 3D está pintada e **antes** de ela chegar à tela. O quadro vira uma imagem, e cada efeito é um shader que lê essa imagem e devolve outra: brilho, correção de cor, suavização de serrilhado.

> [!analogia] O laboratório de revelação
>
> O fotógrafo já tirou a foto. No laboratório, ele **clareia** um canto, **suaviza** a pele, **esquenta** a cor, recorta. A cena não está mais ali, e ninguém pode mudar de pose. Ele trabalha sobre o **papel**. E a ordem conta: não se corta a borda antes de decidir o tamanho.

```animacao
laboratorio-de-revelacao-cpp
```

## Pintar em uma imagem

Por padrão, a OpenGL pinta na janela. Um **framebuffer** próprio troca o destino por uma textura:

```cpp
GLuint fbo, imagem;
glGenTextures(1, &imagem);
glBindTexture(GL_TEXTURE_2D, imagem);
glTexStorage2D(GL_TEXTURE_2D, 1, GL_RGBA16F, largura, altura);      // guarda luz acima de 1
glGenFramebuffers(1, &fbo);
glBindFramebuffer(GL_FRAMEBUFFER, fbo);                              // daqui em diante, pinta na textura
glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, imagem, 0);
// ... desenhar a cena ...
glBindFramebuffer(GL_FRAMEBUFFER, 0);                                // volta para a janela
```

(`glTexStorage2D` é da versão 4.2. Na 4.1, use `glTexImage2D` com um ponteiro nulo.) Se houver teste de profundidade, a imagem de profundidade também precisa ser presa ao framebuffer.

Cada efeito desenha então **um triângulo que cobre a tela toda**, e o fragment shader lê a imagem anterior.

## A fila dos efeitos

**Uma ordem que funciona**

```fluxo
Cena pronta | Em HDR, linear
Suavização no tempo ou upscaling | Precisa dos valores originais
Desfoque de fundo e de movimento | Ainda com luz de verdade
Bloom | Soma o brilho do que passou de 1
Exposição e tone mapping | Encaixa na faixa da tela
Correção de cor | O tom da fase: frio, quente, sépia
FXAA e granulado | Trabalham com a cor final
Interface | Por cima, sem nenhum efeito
```

A interface fica fora porque um texto com desfoque ou brilho deixa de ser lido.

## Bloom

Olhando para uma lâmpada forte, o brilho vaza para os lados. O **bloom** imita isso: **separa** os pontos muito claros, **borra** essa imagem e **soma** de volta.

O desfoque é a parte cara. Um quadrado de 9 × 9 pede 81 leituras por ponto. Mas borrar na horizontal e depois na vertical dá o mesmo resultado com 9 + 9 = **18**:

```cpp bloom.cpp
#include <algorithm>
#include <array>
#include <cmath>
#include <print>
#include <string>
#include <vector>

constexpr int L = 60, A = 15, R = 4;                         // raio 4: 9 leituras por passada
using Imagem = std::vector<float>;
float ler(const Imagem& m, int x, int y) { return m[std::clamp(y, 0, A - 1) * L + std::clamp(x, 0, L - 1)]; }

Imagem borrar(const Imagem& m, int dx, int dy) {
  std::array<float, 2 * R + 1> peso;
  float soma = 0;
  for (int k = -R; k <= R; ++k) soma += peso[k + R] = std::exp(-k * k / 8.0f);
  Imagem saida(m.size());
  for (int y = 0; y < A; ++y)
    for (int x = 0; x < L; ++x)
      for (int k = -R; k <= R; ++k) saida[y * L + x] += ler(m, x + k * dx, y + k * dy) * peso[k + R] / soma;
  return saida;
}

void mostrar(const char* titulo, const Imagem& m) {
  std::println("{}", titulo);
  for (int y = 0; y < A; ++y) {
    std::string l;
    for (int x = 0; x < L; ++x) { float v = ler(m, x, y); l += " .:-=+*#%@"[std::clamp(int(v / (v + 0.6f) * 11), 0, 9)]; }
    std::println("{}", l);
  }
}

int main() {
  Imagem cena(L * A, 0.04f);
  auto caixa = [&](int x0, int x1, int y0, int y1, float v) { for (int y = y0; y < y1; ++y) for (int x = x0; x < x1; ++x) cena[y * L + x] = v; };
  caixa(8, 20, 4, 11, 0.5f);                                  // um muro comum
  caixa(38, 44, 6, 9, 12.0f);                                 // uma lâmpada: muito acima de 1

  Imagem claros(cena.size()), final(cena.size());
  std::ranges::transform(cena, claros.begin(), [](float v) { return std::max(v - 1, 0.0f); });   // só o que passa de 1
  Imagem brilho = borrar(borrar(claros, 1, 0), 0, 1);
  for (std::size_t i = 0; i < cena.size(); ++i) final[i] = cena[i] + brilho[i] * 0.5f;
  mostrar("sem bloom", cena);
  mostrar("com bloom", final);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra bloom.cpp -o bloom && ./bloom
```

```text saída
sem bloom
                                                            
                                                            
                                                            
                                                            
        ++++++++++++                                        
        ++++++++++++                                        
        ++++++++++++                  @@@@@@                
        ++++++++++++                  @@@@@@                
        ++++++++++++                  @@@@@@                
        ++++++++++++                                        
        ++++++++++++                                        
                                                            
                                                            
                                                            
                                                            
com bloom
                                                            
                                                            
                                    ...::::...              
                                   .:-======-:.             
        ++++++++++++              .:-+**##**+-:.            
        ++++++++++++              .-=*#%%%%#*=-.            
        ++++++++++++              .-+#@@@@@@#+-.            
        ++++++++++++              .-+#@@@@@@#+-.            
        ++++++++++++              .-+#@@@@@@#+-.            
        ++++++++++++              .-=*#%%%%#*=-.            
        ++++++++++++              .:-+**##**+-:.            
                                   .:-======-:.             
                                    ...::::...              
                                                            
                                                            
```

O muro ficou igual: ele não passa de 1, então não vaza. Só a lâmpada ganhou o halo. Nos jogos, o desfoque largo é feito em imagens cada vez menores, a metade, um quarto, um oitavo, o que dá um halo enorme gastando pouco.

Sem [HDR](/conceitos/cor-gama-e-hdr), uma parede branca e o sol têm o mesmo valor, e **tudo** que é claro brilha. É a origem daquele visual enevoado de muitos jogos de uma época.

## Suavizar o serrilhado

Um ponto da tela está dentro ou fora do triângulo, e as bordas viram escada.

| Técnica | Ideia | Bom | Ruim |
| --- | --- | --- | --- |
| MSAA | Testa várias posições por ponto, só nas bordas | Nítido | Pesa na memória; não ajuda no brilho que pisca |
| FXAA | Procura escadas na imagem pronta e borra | Muito barato | Amolece o texto e os detalhes |
| TAA | Junta amostras dos quadros anteriores | Resolve também o que pisca | Pode deixar rastro |
| SSAA | Desenha em tamanho maior e reduz | O melhor resultado | Caríssimo |

O TAA treme a câmera menos de um ponto por quadro e mistura com o passado, seguindo o movimento de cada objeto. É a mesma base do [upscaling](/conceitos/upscaling-dlss-fsr-e-xess), e por isso os dois costumam vir juntos.

## Efeitos com parcimônia

Aberração nas bordas, granulado, tela escurecida nos cantos, desfoque de movimento, desfoque de fundo. Cada um custa um pouco e esconde um pouco do jogo. Deixe a pessoa **desligar**, sobretudo os que causam enjoo.

> [!atencao] O efeito que só funciona em uma resolução
>
> Um desfoque de 10 pontos é largo em 720 linhas e quase invisível em 4K. Meça os raios em fração da altura da tela, e confira em mais de um tamanho de janela. Ao redimensionar, lembre-se de recriar as imagens intermediárias.
