> [!definicao]
>
> **Interpolar** é calcular uma posição **no meio** de duas conhecidas. Na rede, o jogo guarda as últimas fotos do servidor e desenha os outros jogadores em um instante um pouco **atrasado**, de modo que sempre haja uma foto antes e outra depois.

> [!analogia] Ligar os pontos
>
> No livrinho de **ligar os pontos**, você só traça a linha do 7 ao 8 quando enxerga **os dois**. Se riscasse para onde acha que o 8 vai estar, teria de apagar quando errasse. Vale esperar o próximo ponto aparecer e traçar com segurança, mesmo que a mão fique sempre um ponto atrás.

```animacao
ligar-os-pontos-cpp
```

## O tranco

O servidor manda uma foto a cada 100 ms, e a tela desenha a cada 16. Se o jogo mostrar sempre a última foto recebida, o aspirador fica seis quadros parado e salta. Mandar mais fotos ajuda pouco, porque elas chegam em ritmo irregular.

A interpolação guarda as fotos em uma lista e escolhe o instante a desenhar: **agora menos uma espera**.

```cpp interpolar.cpp
#include <deque>
#include <print>

struct Foto { int tempo; float x; };                 // tempo do servidor, em milissegundos

class Trajeto {
  std::deque<Foto> fotos;
 public:
  void receber(Foto f) {
    if (!fotos.empty() && f.tempo <= fotos.back().tempo) return;      // atrasada ou repetida
    fotos.push_back(f);
    if (fotos.size() > 32) fotos.pop_front();
  }
  float ultima() const { return fotos.empty() ? 0 : fotos.back().x; }
  float em(int tempo) const {
    if (fotos.empty()) return 0;
    if (tempo <= fotos.front().tempo) return fotos.front().x;
    for (std::size_t i = 1; i < fotos.size(); ++i) {
      const Foto &a = fotos[i - 1], &b = fotos[i];
      if (tempo <= b.tempo) {
        const float quanto = float(tempo - a.tempo) / float(b.tempo - a.tempo);   // de 0 a 1
        return a.x + (b.x - a.x) * quanto;
      }
    }
    return fotos.back().x;                           // acabaram as fotos: fica parado no último lugar
  }
};

int main() {
  const int viagem = 40, espera = 200;
  Trajeto aspirador;
  std::println("agora  última foto  interpolado");
  for (int agora = 0; agora <= 800; agora += 10) {
    const int tirada = agora - viagem;               // que foto estaria chegando agora?
    if (tirada >= 0 && tirada % 100 == 0 && tirada != 300)            // a foto 300 se perdeu
      aspirador.receber({tirada, tirada * 0.2f});    // anda 200 pontos por segundo
    if (agora >= 350 && agora % 50 == 0)
      std::println("{:>5}  {:>11}  {:>11}", agora, aspirador.ultima(), aspirador.em(agora - espera));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra interpolar.cpp -o interpolar && ./interpolar
```

```text saída
agora  última foto  interpolado
  350           40           30
  400           40           40
  450           80           50
  500           80           60
  550          100           70
  600          100           80
  650          120           90
  700          120          100
  750          140          110
  800          140          120
```

Na coluna do meio, o aspirador fica parado em 40 por vários quadros e salta direto para 80. Na da direita ele anda 10 a cada 50 ms, sem falhar, mesmo com a foto 300 **perdida**. O jogo ligou o ponto 200 ao 400.

## Quanto esperar?

A espera precisa cobrir o intervalo entre as fotos e mais as surpresas:

| Espera | Aguenta | Custo |
| --- | --- | --- |
| Um intervalo | Nenhuma perda e quase nenhum jitter | Pequeno |
| Dois intervalos | Uma foto perdida | Os outros aparecem mais no passado |
| Três ou mais | Rajadas curtas | Atraso que se nota em jogos rápidos |

A 20 fotos por segundo, dois intervalos são 100 ms. Muitos jogos ajustam a espera sozinhos: medem o [jitter](/conceitos/latencia-jitter-e-perda-de-pacotes) e aumentam ou diminuem bem devagar.

O instante a desenhar vem do [relógio compartilhado](/conceitos/relogio-compartilhado-em-jogos). Não use a hora em que o pacote **chegou**: ela carrega toda a irregularidade da rede. Use o número do tick escrito na foto.

## Você vive em dois tempos

Na sua tela, o seu personagem está no **futuro** (predito) e os outros estão no **passado** (interpolados). Isso tem uma consequência estranha: o que você vê nunca existiu, daquele jeito, no servidor.

Para andar e explorar, não faz diferença. Para acertar um tiro, faz, e o servidor precisa levar em conta. É o que a [compensação de lag](/conceitos/compensacao-de-lag-em-jogos) faz.

## Nem tudo se interpola

- **Ângulos:** de 350 para 10 graus são 20 graus, e não 340. Vá pelo [lado mais curto](/conceitos/atan2-virar-para-o-alvo).
- **Sim ou não:** porta aberta, arma na mão. Mostre o valor da foto de trás até chegar à da frente.
- **Teletransporte:** se a foto diz "surgiu em outro lugar", salte. Interpolar faria o personagem riscar o mapa voando, atravessando paredes. Mande um sinal na foto para avisar.

## E se as fotos acabarem?

O código acima para no último lugar conhecido. A alternativa é **extrapolar**: seguir na mesma velocidade e torcer.

| | Interpolar | Extrapolar |
| --- | --- | --- |
| Mostra | O passado, certo | O presente, chutado |
| Erra quando | Nunca, entre duas fotos | O outro vira ou para |
| Bom para | Pessoas correndo | Navios, trens, carros em reta |

Extrapolar por até uns 100 ms disfarça uma falha curta. Mais que isso, o personagem atravessa a parede e volta. Melhor parar e mostrar o aviso de conexão ruim.

> [!atencao] Interpolar o próprio personagem pela rede
>
> O seu personagem usa predição. Se ele também passar pela lista de fotos, o controle volta a responder com atraso. Separe os dois caminhos desde o começo: um para quem eu controlo, outro para todos os demais.
