> [!definicao]
>
> Três números descrevem uma conexão. **Latência** é quanto um pacote demora para chegar. **Jitter** é o quanto essa demora varia. **Perda** é a porcentagem que some. O **ping** que os jogos mostram é o tempo de ida e volta, também chamado de RTT.

> [!analogia] O pão na porta
>
> O padeiro deixa o pão na sua porta toda manhã. Se ele sempre leva 20 minutos, você se acostuma: isso é **latência**. Se um dia leva 15 e no outro 50, fica difícil marcar a hora do café: isso é **jitter**. E tem o dia em que o pão **não vem**. Para tomar café tranquilo mesmo assim, você passa a pôr a mesa um pouco mais tarde.

```animacao
pao-na-porta-cpp
```

## Um mínimo que não dá para comprar

A luz na fibra óptica percorre cerca de 200 mil quilômetros por segundo. Parece muito até fazer a conta:

| Distância em linha reta | Só a ida | Ida e volta, no mínimo |
| --- | --- | --- |
| 400 km (cidades vizinhas grandes) | 2 ms | 4 ms |
| 2.700 km (sudeste ao norte do Brasil) | 13,5 ms | 27 ms |
| 8.000 km (Brasil a Portugal) | 40 ms | 80 ms |

Na vida real é mais, porque os cabos fazem curvas e cada aparelho no caminho gasta um pouco. Nenhum plano de internet melhora a tabela. O que resolve é pôr o servidor **perto** dos jogadores.

## Medir os três

Este programa imita 1.000 pacotes em uma conexão irregular e calcula os números que um jogo mostraria:

```cpp medir.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <random>
#include <vector>

int main() {
  std::mt19937 motor(2027);
  auto sorteio = [&](int ate) { return int(motor() % unsigned(ate)); };

  std::vector<int> tempos;                             // só dos que chegaram
  int perdidos = 0;
  for (int i = 0; i < 1000; ++i) {
    if (sorteio(100) < 2) { ++perdidos; continue; }    // 2% somem
    int t = 40 + sorteio(15);                          // o normal: de 40 a 54 ms
    if (sorteio(100) < 5) t += 60 + sorteio(60);       // 5% pegam congestionamento
    tempos.push_back(t);
  }

  double soma = 0, variacao = 0;
  for (std::size_t i = 0; i < tempos.size(); ++i) {
    soma += tempos[i];
    if (i > 0) variacao += std::abs(tempos[i] - tempos[i - 1]);
  }
  std::println("latência média: {:.1f} ms", soma / double(tempos.size()));
  std::println("jitter:         {:.1f} ms (diferença média entre vizinhos)", variacao / double(tempos.size() - 1));
  std::println("perda:          {:.1f}%", perdidos / 10.0);

  std::ranges::sort(tempos);
  std::println("metade chega em até {} ms; 95% em até {}; o pior em {}", tempos[tempos.size() / 2],
               tempos[tempos.size() * 95 / 100], tempos.back());

  std::println("\nespera  chegam tarde");
  for (int espera : {45, 55, 80, 120, 160}) {
    auto tarde = std::ranges::count_if(tempos, [&](int t) { return t > espera; });
    std::println("{:>3} ms  {:>6.1f}%", espera, 100.0 * double(tarde) / double(tempos.size()));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra medir.cpp -o medir && ./medir
```

```text saída
latência média: 51.8 ms
jitter:         13.9 ms (diferença média entre vizinhos)
perda:          2.4%
metade chega em até 47 ms; 95% em até 111; o pior em 170

espera  chegam tarde
 45 ms    61.7%
 55 ms     5.3%
 80 ms     5.3%
120 ms     4.1%
160 ms     0.8%
```

A média parece ótima e esconde os picos. Quem joga sente o pior caso, e não a média. Por isso se olha também o **percentil 95**: o tempo dentro do qual chegam 95 de cada 100 pacotes. O assunto está em [Percentis de latência](/conceitos/percentis-de-latencia).

## Pôr a mesa mais tarde

A segunda parte da saída é o remédio contra o jitter. Em vez de usar cada pacote no instante em que chega, o jogo espera um tempo fixo e usa todos no mesmo ritmo. Com 55 ms de espera, só os congestionados chegam tarde.

Isso se chama **buffer de jitter**. É uma troca: você aceita ver o mundo um pouquinho no passado e, em troca, ele se move liso. Esperar 160 ms eliminaria quase tudo, mas aí o jogo inteiro ficaria atrasado.

## O que cada um causa na tela

| Sintoma | Causa provável | Técnica |
| --- | --- | --- |
| Meu personagem responde tarde | Latência | [Predição no cliente](/conceitos/predicao-no-cliente-e-reconciliacao) |
| Os outros andam aos trancos | Jitter | [Interpolação](/conceitos/interpolacao-de-entidades-em-jogos) com uma espera maior |
| Alguém some e reaparece adiante | Perda de vários pacotes seguidos | Interpolação e um aviso de conexão ruim |
| Atirei nele e não acertou | Latência dos dois | [Compensação de lag](/conceitos/compensacao-de-lag-em-jogos) |
| Tudo piora quando alguém vê vídeo em casa | Fila cheia no roteador | Enviar menos; cabo no lugar do Wi-Fi |

Mostre o ping e a perda em um canto da tela, como opção. Ajuda o jogador a saber se o problema é do jogo ou da casa dele, e melhora muito os relatos de defeito.

> [!nao] Perda vem em rajadas
>
> O programa sorteia cada pacote sozinho. Na vida real, as perdas costumam vir juntas: cinco seguidos, e depois minutos sem nenhuma. O Wi-Fi faz muito isso. Teste seu jogo também com [rajadas](/conceitos/simular-rede-ruim-em-jogos).

> [!atencao] Testar só em casa
>
> Na mesma máquina, o ping fica abaixo de 1 ms e nada se perde. Qualquer jogo parece perfeito assim. Ligue um simulador de rede ruim desde a primeira semana.
