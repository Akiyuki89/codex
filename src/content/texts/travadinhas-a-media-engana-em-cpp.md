> [!definicao]
>
> Uma **travadinha** (em inglês, *stutter*) é um quadro que demora muito mais que os vizinhos. Como acontece poucas vezes, quase não mexe na **média**. Por isso se mede o jogo olhando os **piores quadros**, e não só a média deles.

> [!analogia] O ônibus da média perfeita
>
> A placa diz: "um ônibus a cada **10 minutos**, em média". Na prática, passam quatro colados e depois nada por quarenta minutos. A média está certíssima. Quem ficou na chuva discorda.

```animacao
onibus-da-media-cpp
```

## O mesmo número, dois jogos

```cpp quadros.cpp
#include <algorithm>
#include <numeric>
#include <print>
#include <vector>

struct Resumo { double media, p50, p99, pior, lento1; };

Resumo resumir(std::vector<double> ms) {
  std::ranges::sort(ms);
  std::size_t n = ms.size(), um = std::max<std::size_t>(1, n / 100);
  double piores = std::accumulate(ms.end() - um, ms.end(), 0.0) / um;
  return {std::accumulate(ms.begin(), ms.end(), 0.0) / n, ms[n / 2], ms[n * 99 / 100], ms.back(), 1000 / piores};
}

int main() {
  std::vector<double> firme(1000, 12.0);                    // todo quadro igual

  std::vector<double> travado(1000, 11.0);                  // quase todo quadro é melhor...
  for (int i = 0; i < 1000; i += 80) travado[i] = 88.0;     // ...e de vez em quando, um susto

  for (auto& [nome, lista] : {std::pair{"firme", firme}, std::pair{"travado", travado}}) {
    auto r = resumir(lista);
    std::println("{:<8} média {:.1f} ms ({:.0f} por segundo), metade {:.0f}, p99 {:.0f}, pior {:.0f}, 1% low {:.0f}",
                 nome, r.media, 1000 / r.media, r.p50, r.p99, r.pior, r.lento1);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra quadros.cpp -o quadros && ./quadros
```

```text saída
firme    média 12.0 ms (83 por segundo), metade 12, p99 12, pior 12, 1% low 83
travado  média 12.0 ms (83 por segundo), metade 11, p99 88, pior 88, 1% low 11
```

As médias são iguais, e mais da metade dos quadros do "travado" é **melhor**. Mas quase uma vez por segundo a imagem congela por 88 ms, mais de cinco quadros de 60 por segundo. É desse jogo que as pessoas reclamam.

## Os números que interessam

| Número | O que responde |
| --- | --- |
| Média | Quanto trabalho há no total. Sozinha, não diz se está bom |
| Mediana (p50) | Como é o quadro típico |
| p99 | 99 em cada 100 quadros são mais rápidos que isto |
| Pior | O maior susto |
| *1% low* | O ritmo, em quadros por segundo, durante o 1% mais lento |

Cada programa calcula o *1% low* de um jeito um pouco diferente, então compare números da mesma ferramenta. Como funcionam os percentis está em [Percentis de latência](/conceitos/percentis-de-latencia).

## De onde vêm os sustos

| Causa | Como reconhecer | Remédio |
| --- | --- | --- |
| Ler arquivo no meio da partida | Trava ao entrar em uma área | [Carregar em segundo plano](/conceitos/carregar-em-segundo-plano-sem-travar-em-cpp) |
| Pedir muita memória de uma vez | Trava quando nascem muitos inimigos | [Reservar antes](/conceitos/evitar-alocacoes-no-quadro-em-cpp) |
| Compilar shader na hora do uso | Trava na **primeira** vez de cada efeito | Preparar todos na tela de carregamento |
| Muita coisa no mesmo quadro | Trava a cada segundo cravado | [Fatiar](/conceitos/orcamento-de-tempo-por-quadro-em-cpp) entre os quadros |
| Coletor de lixo de outra linguagem | Trava de tempos em tempos, sem motivo | Criar menos objetos no script |

*Shader* é um programa pequeno que roda na placa de vídeo; o [módulo de gráficos](/conceitos/vertex-e-fragment-shaders) explica.

## Caçar um susto

Saber que houve um quadro de 88 ms não conta o que ele fez. Guarde os últimos quadros e grave quando um passar do limite:

```cpp cacar.cpp
#include <array>
#include <print>

struct Quadro { int numero; double fisica, inimigos, arquivo; double total() const { return fisica + inimigos + arquivo; } };

int main() {
  std::array<Quadro, 4> ultimos{};                     // uma fila circular pequena
  for (int q = 0; q < 300; ++q) {
    Quadro atual{q, 2.0, 3.0 + q % 3, q == 137 ? 61.0 : 0.0};
    ultimos[q % 4] = atual;
    if (atual.total() <= 33) continue;
    std::println("quadro {} levou {:.0f} ms. Os últimos quatro:", q, atual.total());
    for (int i = 1; i <= 4; ++i) {
      const Quadro& u = ultimos[(q + i) % 4];
      std::println("  {}: fisica {:.0f}, inimigos {:.0f}, arquivo {:.0f}", u.numero, u.fisica, u.inimigos, u.arquivo);
    }
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra cacar.cpp -o cacar && ./cacar
```

```text saída
quadro 137 levou 68 ms. Os últimos quatro:
  134: fisica 2, inimigos 5, arquivo 0
  135: fisica 2, inimigos 3, arquivo 0
  136: fisica 2, inimigos 4, arquivo 0
  137: fisica 2, inimigos 5, arquivo 61
```

O culpado aparece na última linha. A lista que dá a volta é uma [fila circular](/conceitos/fila-circular-feita-a-mao-em-cpp). Ferramentas como o [Tracy](/conceitos/profilers-perf-tracy-e-vtune-em-cpp) fazem isso com mais detalhe.

> [!nao] Ritmo também conta
>
> Quadros de 10, 23, 10, 23 ms têm média de 16,5 e cansam os olhos. Uma tela comum troca a imagem em intervalos fixos; quadros que chegam fora do compasso ficam na tela por tempos diferentes. Um ritmo firme de 30 costuma agradar mais que um de 45 que balança.

> [!atencao] Não corte o pico da conta
>
> Ao medir, é tentador descartar "aquele quadro estranho". Em um teste de função, faz sentido: a máquina se distraiu. No jogo, o quadro estranho **é** o problema.
