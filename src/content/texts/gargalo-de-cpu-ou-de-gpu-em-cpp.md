> [!definicao]
>
> Dois processadores fazem o quadro. A **CPU** roda as regras do jogo e escreve a lista do que desenhar. A **GPU**, a placa de vídeo, pinta os pontos da tela. O **gargalo** é o mais lento deles: é ele que decide quantos quadros saem por segundo.

> [!analogia] Um lava, outro seca
>
> Na pia da oficina, Ana **lava** e Beto **seca**. Ana leva 5 segundos por prato, e Beto, 12. Saem pratos prontos a cada 12 segundos. Se Ana passar a lavar em 3, os pratos molhados se empilham e **nada muda no fim da fila**. Ou Beto ganha um pano melhor, ou ganha menos pratos para secar.

```animacao
um-lava-outro-seca-cpp
```

## Ao mesmo tempo, um quadro atrás

Enquanto a GPU pinta o quadro 7, a CPU já prepara o 8. Por isso os tempos não se somam:

```cpp pia.cpp
#include <algorithm>
#include <print>

void simular(const char* nome, double cpu, double gpu) {
  double cpuLivre = 0, gpuLivre = 0;
  for (int q = 0; q < 1000; ++q) {
    double entregue = cpuLivre + cpu;                 // a CPU prepara
    double comeca = std::max(entregue, gpuLivre);     // a GPU pode estar ocupada
    gpuLivre = comeca + gpu;
    cpuLivre = std::max(entregue, comeca);            // não deixa a fila crescer
  }
  double quadro = gpuLivre / 1000;
  std::println("{:<22} CPU {:>2} ms, GPU {:>2} ms: quadro {:.1f} ms, {:.0f} por segundo", nome, cpu, gpu, quadro, 1000 / quadro);
}

int main() {
  simular("como está", 5, 12);
  simular("CPU mais rápida", 3, 12);
  simular("GPU com menos serviço", 5, 7);
  simular("muitos inimigos", 15, 7);
}
```

```bash
g++ -std=c++23 pia.cpp -o pia && ./pia
```

```text saída
como está              CPU  5 ms, GPU 12 ms: quadro 12.0 ms, 83 por segundo
CPU mais rápida        CPU  3 ms, GPU 12 ms: quadro 12.0 ms, 83 por segundo
GPU com menos serviço  CPU  5 ms, GPU  7 ms: quadro 7.0 ms, 143 por segundo
muitos inimigos        CPU 15 ms, GPU  7 ms: quadro 15.0 ms, 67 por segundo
```

Acelerar a CPU de 5 para 3 ms não rendeu nada. Aliviar a GPU, sim. E na última linha o gargalo **mudou de lado**: ele depende da cena, não do jogo.

## Descobrir de que lado está

O teste mais barato não precisa de ferramenta. Mude uma coisa e olhe o tempo do quadro:

| Mude isto | Se melhorou muito | Se não mudou |
| --- | --- | --- |
| Resolução pela metade | GPU, pintando pontos demais | Não é isso. Talvez a CPU |
| Tirar todos os inimigos | CPU, com as regras deles, ou GPU, com os modelos | Outro lugar |
| Parar a lógica e desenhar a cena congelada | CPU, nas regras | GPU, ou a preparação do desenho |
| Câmera virada para a parede | GPU, ou objetos demais | CPU, nas regras |

Desligue antes a sincronia vertical (*vsync*), que faz o jogo esperar a tela. Com ela ligada, tudo parece levar 16,7 ms.

Há um sinal na medida da CPU também: se a função que **entrega o quadro** (`EndDrawing` na raylib, `SwapBuffers` no OpenGL, `Present` no DirectX) demora muito, a CPU costuma estar ali parada, esperando a GPU ou a tela.

## Medir a GPU

Ligar e desligar um cronômetro em volta da ordem de desenhar mede só o tempo de **dar a ordem**. A GPU executa depois. Ela tem o próprio relógio, e pede-se assim em OpenGL:

```cpp gpu.cpp
GLuint consulta;
glGenQueries(1, &consulta);

glBeginQuery(GL_TIME_ELAPSED, consulta);
desenharSombras();
glEndQuery(GL_TIME_ELAPSED);

// alguns quadros depois, quando a resposta já chegou:
GLuint64 ns = 0;
glGetQueryObjectui64v(consulta, GL_QUERY_RESULT, &ns);
```

O trecho é da documentação do OpenGL, para rodar na sua máquina. Pedir a resposta cedo demais faz a CPU **parar e esperar**, e a medida vira um novo gargalo. Programas como o [RenderDoc](/conceitos/depurar-com-renderdoc-em-jogos) e os dos fabricantes de placas mostram o tempo de cada etapa.

## O que fazer

```ramos
De que lado está o gargalo?
GPU, pontos demais -> Menos resolução, menos efeitos de tela cheia, menos transparência empilhada
GPU, triângulos demais -> Modelos mais leves ao longe
CPU, nas regras -> Os artigos deste módulo
CPU, mandando desenhar -> Juntar objetos iguais em uma ordem só
```

Os remédios gráficos estão em [Culling e nível de detalhe](/conceitos/culling-e-nivel-de-detalhe-lod) e [Draw calls, lotes e instancing](/conceitos/draw-calls-lotes-e-instancing).

> [!nao] A folga pode ser aproveitada
>
> Se a GPU está no limite e a CPU espera 7 ms por quadro, esses 7 ms são de graça: mais inimigos, física melhor. O contrário vale também.

> [!atencao] Não misture os dois
>
> "O jogo está lento" leva gente a gastar semanas nas regras quando a placa é que não dava conta. Faça o teste da resolução no primeiro minuto.
