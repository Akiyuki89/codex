> [!definicao]
>
> **Upscaling** é pintar o jogo em uma resolução menor que a da tela e **reconstruir** a imagem grande. **DLSS** (NVIDIA), **FSR** (AMD) e **XeSS** (Intel) são as três famílias mais usadas. Elas aproveitam os quadros anteriores para recuperar detalhes que um quadro pequeno não tem.

> [!analogia] O restaurador de fotos
>
> Ele recebe quatro fotos pequenas da mesma fachada, cada uma tirada **um passo para o lado**. Nenhuma mostra tudo. Uma pegou a maçaneta; outra, o número da porta. **Juntando as quatro**, ele monta um retrato grande e nítido. Se alguém passou andando, precisa saber **para onde a pessoa foi**, ou ela sai com quatro sombras.

```animacao
restaurador-de-fotos-cpp
```

## Quanto se economiza

O trabalho do fragment shader cresce com o número de pontos:

```cpp contas.cpp
#include <print>

int main() {
  struct Modo { const char* nome; double escala; };
  const int L = 3840, A = 2160;
  std::println("{:<18} {:>11} {:>18}", "modo", "pinta em", "pontos pintados");
  for (Modo m : {Modo{"nativo", 1.0}, {"qualidade", 1.5}, {"equilibrado", 1.7}, {"desempenho", 2.0}, {"ultra desempenho", 3.0}}) {
    int l = int(L / m.escala), a = int(A / m.escala);
    std::println("{:<18} {:>6}x{:<4} {:>17.0f}%", m.nome, l, a, 100.0 * l * a / (double(L) * A));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra contas.cpp -o contas && ./contas
```

```text saída
modo                  pinta em    pontos pintados
nativo               3840x2160               100%
qualidade            2560x1440                44%
equilibrado          2258x1270                35%
desempenho           1920x1080                25%
ultra desempenho     1280x720                 11%
```

Essas escalas são as que a AMD publica para o FSR. Os mesmos nomes têm escalas diferentes em outras técnicas: no XeSS 3, "qualidade" é 1,7 e "desempenho" é 2,3. Ao comparar, compare a **resolução de entrada**, e não o nome.

Sombras, física e lógica não diminuem com isso. Se o limite do jogo é a [CPU](/conceitos/gargalo-de-cpu-ou-de-gpu-em-cpp), o upscaling não muda quase nada.

## Esticar ou juntar

Esticar uma imagem pequena só inventa transições suaves. A saída é a câmera **tremer** menos de um ponto por quadro, para cada quadro amostrar um lugar diferente, e acumular.

O programa pinta uma cerca fina com um quarto dos pontos. Compara a imagem esticada com a acumulada em quatro quadros, e depois faz a cerca andar:

```cpp acumular.cpp
#include <array>
#include <print>
#include <string>
#include <vector>

constexpr int L = 64, A = 10;                                     // a tela; o jogo pinta 32 x 5
using Tela = std::vector<float>;
float cerca(int x, int y) { x = (x + 6400) % 16; return x == y || x == 15 - y || y == 5; }   // ripas finas

void mostrar(const char* nome, const Tela& t, int passo) {
  int erros = 0;
  std::println("{}", nome);
  for (int y = 0; y < A; ++y) {
    std::string linha;
    for (int x = 0; x < L; ++x) {
      float v = t[y * L + x];
      linha += v > 0.5f ? '#' : ' ';
      erros += v != cerca(x - passo, y);
    }
    std::println("{}", linha);
  }
  std::println("pontos errados: {:.0f}%\n", 100.0 * erros / (L * A));
}

// Pinta um quadro pequeno, com a câmera deslocada, e guarda cada amostra no seu lugar da tela grande.
void pintar(Tela& t, int jx, int jy, int passo) {
  for (int y = 0; y < A / 2; ++y)
    for (int x = 0; x < L / 2; ++x) t[(y * 2 + jy) * L + x * 2 + jx] = cerca(x * 2 + jx - passo, y * 2 + jy);
}

int main() {
  constexpr std::array<std::array<int, 2>, 4> tremor{{{0, 0}, {1, 1}, {1, 0}, {0, 1}}};

  Tela esticada(L * A), junta(L * A), rastro(L * A), seguida(L * A);
  for (int y = 0; y < A; ++y)
    for (int x = 0; x < L; ++x) esticada[y * L + x] = cerca(x / 2 * 2, y / 2 * 2);
  mostrar("um quadro, esticado", esticada, 0);

  for (auto [jx, jy] : tremor) pintar(junta, jx, jy, 0);
  mostrar("quatro quadros, cerca parada", junta, 0);

  for (int q = 0; q < 8; ++q) {                                   // agora a cerca anda 2 pontos por quadro
    auto [jx, jy] = tremor[q % 4];
    pintar(rastro, jx, jy, q * 2);                                // ignora o movimento
    for (int y = 0; y < A; ++y)                                   // leva o passado junto com a cerca
      for (int x = L - 1; x >= 0; --x) seguida[y * L + x] = x >= 2 ? seguida[y * L + x - 2] : 0;
    pintar(seguida, jx, jy, q * 2);
  }
  mostrar("andando, sem informar o movimento", rastro, 14);
  mostrar("andando, com o movimento informado", seguida, 14);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra acumular.cpp -o acumular && ./acumular
```

```text saída
um quadro, esticado
##              ##              ##              ##              
##              ##              ##              ##              
  ##              ##              ##              ##            
  ##              ##              ##              ##            
    ##              ##              ##              ##          
    ##              ##              ##              ##          
      ##              ##              ##              ##        
      ##              ##              ##              ##        
        ##              ##              ##              ##      
        ##              ##              ##              ##      
pontos errados: 20%

quatro quadros, cerca parada
#              ##              ##              ##              #
 #            #  #            #  #            #  #            # 
  #          #    #          #    #          #    #          #  
   #        #      #        #      #        #      #        #   
    #      #        #      #        #      #        #      #    
################################################################
      #  #            #  #            #  #            #  #      
       ##              ##              ##              ##       
       ##              ##              ##              ##       
      #  #            #  #            #  #            #  #      
pontos errados: 0%

andando, sem informar o movimento
        #  #            #  #            #  #            #  #    
           ##              ##              ##              ##   
         ##              ##              ##              ##     
          #  #            #  #            #  #            #  #  
       #    #          #    #          #    #          #    #   
################################################################
     #        #      #        #      #        #      #        # 
 #    #          #    #          #    #          #    #         
#  #            #  #            #  #            #  #            
   ##              ##              ##              ##           
pontos errados: 18%

andando, com o movimento informado
             ##              ##              ##              ## 
            #  #            #  #            #  #            #  #
           #    #          #    #          #    #          #    
          #      #        #      #        #      #        #     
         #        #      #        #      #        #      #      
# # ############################################################
       #            #  #            #  #            #  #        
     ##              ##              ##              ##         
     ##              ##              ##              ##         
    #  #            #  #            #  #            #  #        
pontos errados: 1%
```

Na imagem esticada, a travessa horizontal desapareceu: nenhuma amostra caiu nela. Com quatro quadros, ela voltou.

No terceiro desenho, as ripas saem quebradas: cada pedaço está onde a cerca **esteve** em um quadro diferente. É o **rastro** (*ghosting*), o defeito típico dessas técnicas em objetos que não informam o próprio movimento. No último, o erro que sobrou fica na borda esquerda, que acabou de entrar na tela e ainda não tem passado.

Nos jogos o movimento não cai em pontos inteiros, a luz muda e coisas surgem de trás de outras. Decidir, ponto a ponto, quanto do passado ainda vale é a parte difícil. É nela que entram as redes neurais.

## O que o jogo entrega

| Dado | Para quê |
| --- | --- |
| Cor em baixa resolução, antes do tone mapping | A imagem |
| Profundidade | Saber quem está na frente |
| Vetores de movimento | Achar o ponto no quadro anterior |
| O tremor da câmera neste quadro | Encaixar a amostra no lugar |

O upscaler entra no lugar do TAA, no começo do [pós-processamento](/conceitos/pos-processamento-bloom-tone-mapping-e-anti-aliasing). A interface vem depois, na resolução da tela. Texturas pedem um ajuste no nível de mipmap, para virem com o detalhe da tela grande.

## As três famílias

Situação em janeiro de 2027, conforme as páginas dos fabricantes. Esta parte muda rápido.

| Técnica | Onde roda |
| --- | --- |
| DLSS | GeForce RTX. A geração de quadros pede a série 40 ou 50 |
| FSR 3 | Código aberto (licença MIT), DirectX 12 e Vulkan, inclusive em placas de outras marcas |
| FSR Upscaling 4.1 | Radeon das séries RX 6000, 7000 e 9000 |
| XeSS | Placas Intel e, no DirectX 12, de outras marcas com Shader Model 6.4 |

Cada uma tem o seu kit de desenvolvimento em C++. As engines grandes têm plugins, o que poupa a integração à mão.

## Gerar quadros

A **geração de quadros** é outra coisa: cria quadros inteiros **entre** dois que o jogo calculou. Com 60 calculados e 60 criados, a tela mostra 120.

Os quadros criados não leem o controle. E, para criar um no meio, é preciso **segurar** o próximo, o que acrescenta atraso. Partindo de 30 quadros, a imagem fica lisa e o jogo continua pesado na mão. Ela serve para quem já está bem.

> [!atencao] Otimizar com o upscaling ligado
>
> Se o jogo só atinge a meta no modo desempenho, a pessoa com uma tela menor não tem para onde fugir. Ajuste o jogo em uma resolução nativa razoável, e ofereça o upscaling como folga. E compare em **movimento**: parada, qualquer técnica parece ótima.
