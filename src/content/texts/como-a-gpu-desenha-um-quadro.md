> [!definicao]
>
> A **GPU** é o processador da placa de vídeo. Ele é feito para repetir **a mesma conta em muitos lugares ao mesmo tempo**. Para desenhar um quadro, a CPU monta uma lista de pedidos ("esta malha, com esta cor, neste lugar") e a GPU descobre a cor de cada ponto da tela.

> [!analogia] O mosaico da escola
>
> O muro da escola vai virar um mosaico de dois mil azulejos. Um artista sozinho levaria meses. A diretora entrega **um azulejo e o mesmo bilhete** a cada aluno: "se o seu azulejo cai dentro do sol, pinte de amarelo; senão, de azul". Ninguém pergunta nada ao colega. Em uma tarde o muro está pronto.

```animacao
mosaico-da-escola-cpp
```

## O bilhete em código

O bilhete é uma função: recebe a posição de um ponto e devolve a cor. Veja a ideia inteira rodando na CPU, com letras no lugar das cores:

```cpp mosaico.cpp
#include <cmath>
#include <print>
#include <string>

// O bilhete. Só conhece o próprio ponto, de -1 a 1 nos dois eixos.
float clareza(float x, float y) {
  float d = std::hypot(x - 0.4f, y + 0.2f);          // distância até o centro do sol
  if (d < 0.5f) return 1.0f;                          // dentro do sol
  if (y > 0.6f) return 0.25f;                         // chão
  return std::max(0.0f, 0.7f - d * 0.6f);             // céu, mais claro perto do sol
}

int main() {
  const std::string tons = " .:-=+*#%@";
  constexpr int L = 60, A = 18;
  for (int j = 0; j < A; ++j) {
    std::string linha;
    for (int i = 0; i < L; ++i) {
      float x = (i + 0.5f) / L * 2 - 1, y = (j + 0.5f) / A * 2 - 1;
      linha += tons[int(clareza(x * 1.6f, y) * 9)];
    }
    std::println("{}", linha);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra mosaico.cpp -o mosaico && ./mosaico
```

```text saída
                          ......:::::::::::......           
                       .....:::::::::::::::::::.....        
                      ....::::::-----------::::::....       
                     ....::::---@@@@@@@@@@@---::::....      
                    ....::::--@@@@@@@@@@@@@@@--::::....     
                   ....::::--@@@@@@@@@@@@@@@@@--::::....    
                   ....:::--@@@@@@@@@@@@@@@@@@@--:::....    
                   ....:::--@@@@@@@@@@@@@@@@@@@--:::....    
                   ....:::---@@@@@@@@@@@@@@@@@---:::....    
                    ...::::--@@@@@@@@@@@@@@@@@--::::...     
                    ....::::---@@@@@@@@@@@@@---::::....     
                     .....::::-----@@@@@-----::::.....      
                       ....:::::::-------:::::::....        
                         .....:::::::::::::::.....          
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
```

Os dois `for` visitam os pontos **um de cada vez**. A função não olha o vizinho nem depende da ordem. É por isso que uma GPU pode entregar cada ponto a um operário diferente. Um programa assim, que roda uma vez por ponto, se chama **fragment shader**, e tem artigo próprio em [Vertex e fragment shaders](/conceitos/vertex-e-fragment-shaders).

Uma tela de 1920 × 1080 tem 2.073.600 pontos. A 60 quadros por segundo são **124 milhões de bilhetes por segundo**, se cada ponto for pintado uma vez só.

## Dois jeitos de trabalhar

| | CPU | GPU |
| --- | --- | --- |
| Operários | Poucos, muito espertos | Milhares, mais lentos um a um |
| Bom em | Decisões, tarefas diferentes em sequência | A mesma conta em muitos dados |
| Sofre com | Repetir milhões de vezes | Cada operário querendo um caminho diferente |
| No jogo | Regras, inimigos, montar a lista | Cores, sombras, partículas |

A comparação fora dos jogos está em [CPU e GPU](/conceitos/cpu-e-gpu).

## A lista de pedidos

A CPU não diz "pinte agora e me espere". Ela **anota** comandos em uma lista, entrega a lista e vai cuidar do próximo quadro:

**Da CPU até a tela**

```fluxo
Regras | O jogo atualiza o mundo
Lista | "Limpe a tela. Use este shader. Desenhe esta malha 20 vezes."
Entrega | O programa da placa, o driver, traduz e enfileira
Desenho | A GPU executa em uma imagem escondida
Troca | A imagem pronta vai para a tela
```

A imagem escondida existe pelo motivo que você já viu na [cortina do teatrinho](/conceitos/abrir-uma-janela-e-desenhar): ninguém pode ver o quadro pela metade. O grupo de imagens que se revezam chama-se *swapchain*.

## Um quadro de vantagem

Como cada uma tem a sua tarefa, elas trabalham **ao mesmo tempo**, em quadros diferentes. Este programa calcula os horários, com 6 ms de CPU e 10 ms de GPU por quadro:

```cpp horarios.cpp
#include <algorithm>
#include <print>

int main() {
  constexpr int cpu = 6, gpu = 10;
  int livreCpu = 0, livreGpu = 0, fimAnterior = 0;
  for (int q = 1; q <= 6; ++q) {
    int comeca = std::max(livreCpu, q > 1 ? fimAnterior - gpu : 0);  // no máximo um quadro pronto na fila
    int entrega = comeca + cpu;
    int pinta = std::max(entrega, livreGpu);
    int pronto = pinta + gpu;
    std::println("quadro {}: CPU {:>2} a {:>2} | GPU {:>2} a {:>2} | do começo à tela {} ms", q, comeca, entrega, pinta,
                 pronto, pronto - comeca);
    livreCpu = entrega;
    livreGpu = fimAnterior = pronto;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra horarios.cpp -o horarios && ./horarios
```

```text saída
quadro 1: CPU  0 a  6 | GPU  6 a 16 | do começo à tela 16 ms
quadro 2: CPU  6 a 12 | GPU 16 a 26 | do começo à tela 20 ms
quadro 3: CPU 16 a 22 | GPU 26 a 36 | do começo à tela 20 ms
quadro 4: CPU 26 a 32 | GPU 36 a 46 | do começo à tela 20 ms
quadro 5: CPU 36 a 42 | GPU 46 a 56 | do começo à tela 20 ms
quadro 6: CPU 46 a 52 | GPU 56 a 66 | do começo à tela 20 ms
```

Um quadro fica pronto a cada **10 ms**, e não a cada 16: manda a parte mais lenta. Só que, do segundo em diante, cada um levou 20 ms entre ler o botão e aparecer. Esse atraso é o preço de trabalhar em paralelo. Aumentar a fila aumenta o atraso, e por isso os jogos de reação rápida mantêm a fila curta.

Descobrir qual das duas está segurando o jogo é o assunto de [Gargalo de CPU ou de GPU](/conceitos/gargalo-de-cpu-ou-de-gpu-em-cpp).

## Conversar custa caro

Pedir uma resposta à GPU ("que cor ficou neste ponto?") obriga a CPU a **esperar** tudo que está na fila. Uma pergunta dessas por quadro derruba o paralelismo inteiro. O caminho bom é de mão única: a CPU manda, a GPU pinta. Quando a resposta é mesmo necessária, pede-se agora e lê-se um ou dois quadros depois.

> [!nao] E sem placa de vídeo?
>
> Muitos computadores têm a GPU dentro do próprio processador, dividindo a memória. O modelo é o mesmo. Existe ainda quem faça tudo na CPU, por software: é assim que os exemplos deste módulo rodaram para gerar as imagens em letras. É lento e dá o mesmo desenho.

> [!atencao] Medir o desenho com um cronômetro da CPU
>
> O tempo que `desenhar()` leva na CPU é o de **anotar** os pedidos. A pintura acontece depois. Uma cena pesadíssima pode levar 0,1 ms para ser pedida. Para medir a pintura, use os relógios da própria GPU ou uma ferramenta como o [RenderDoc](/conceitos/depurar-com-renderdoc-em-jogos).
