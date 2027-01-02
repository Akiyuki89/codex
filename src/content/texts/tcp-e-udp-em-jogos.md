> [!definicao]
>
> **TCP** e **UDP** são os dois jeitos mais usados de mandar dados pela internet. O TCP garante que tudo chegue, na ordem em que saiu. O UDP manda cada pacote por conta própria, sem garantia nenhuma. Em troca, um pacote UDP nunca fica parado esperando por outro.

> [!analogia] O trenzinho e os aviõezinhos
>
> No **trenzinho**, os vagões vão no mesmo trilho. Se o terceiro descarrila, os de trás param até ele voltar. Ninguém se perde e a ordem é certa, mas todos esperam. Com **aviõezinhos de papel** é diferente: cada um voa sozinho. Um cai no jardim, outro passa na frente, e os demais chegam sem saber do que caiu.

```animacao
trenzinho-e-avioezinhos-cpp
```

## Um pacote perdido, dois resultados

Um **pacote** é um punhado de dados que viaja junto. De vez em quando um deles some no caminho, e isso é normal na internet.

Vamos mandar a posição do Faísca a cada 50 ms (milissegundos). A viagem leva 40 ms, e a mensagem 3 se perde. No TCP, o computador de origem percebe a falta e manda de novo. Aqui isso custa 200 ms, um valor de exemplo:

```cpp fila.cpp
#include <algorithm>
#include <print>
#include <string>

int main() {
  const int intervalo = 50, viagem = 40, reenvio = 200;      // milissegundos
  int ultimaEntregue = 0;
  std::println("msg  enviada  UDP entrega  TCP entrega  espera extra no TCP");
  for (int n = 1; n <= 9; ++n) {
    const int enviada = n * intervalo;
    const bool perdida = n == 3;
    const int chegou = enviada + viagem;

    std::string udp = perdida ? "nunca" : std::to_string(chegou);
    int tcp = perdida ? chegou + reenvio : chegou;
    tcp = std::max(tcp, ultimaEntregue);                     // só entrega depois da anterior
    ultimaEntregue = tcp;
    std::println("{:>3}  {:>7}  {:>11}  {:>11}  {:>19}", n, enviada, udp, tcp, tcp - chegou);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra fila.cpp -o fila && ./fila
```

```text saída
msg  enviada  UDP entrega  TCP entrega  espera extra no TCP
  1       50           90           90                    0
  2      100          140          140                    0
  3      150        nunca          390                  200
  4      200          240          390                  150
  5      250          290          390                  100
  6      300          340          390                   50
  7      350          390          390                    0
  8      400          440          440                    0
  9      450          490          490                    0
```

Olhe as mensagens 4, 5 e 6. Elas **já tinham chegado** à máquina. O TCP as segurou, porque prometeu entregar em ordem. Na tela, o Faísca congela por um quarto de segundo e depois salta.

No UDP, a mensagem 3 nunca apareceu, e não fez falta: a 4 chegou 50 ms depois, com uma posição mais nova.

Esse engarrafamento tem nome: **bloqueio no início da fila** (em inglês, *head-of-line blocking*).

## O que mandar por onde

A pergunta que decide é: **se este dado chegar atrasado, ainda serve?**

| Dado | Atrasado serve? | Caminho |
| --- | --- | --- |
| Posição, mira, velocidade | Não, já existe outra mais nova | UDP |
| "A porta abriu", "pegou a bateria" | Sim, e precisa chegar | UDP com [confirmação](/conceitos/confiabilidade-sobre-udp-em-jogos) |
| Conversa por texto | Sim | TCP, ou UDP com confirmação |
| Login, compra, lista de amigos | Sim | HTTPS, como em um site |
| Jogada de xadrez ou de cartas | Sim | TCP ou WebSocket |

Repare que o mesmo jogo usa mais de um caminho. Um jogo de ação costuma ter UDP para a partida e HTTPS para a loja e a conta.

## Lado a lado

| | TCP | UDP |
| --- | --- | --- |
| Chega tudo? | Sim, enquanto a conexão existir | Não garante |
| Chega em ordem? | Sim | Não garante |
| Pode repetir? | Não | Pode |
| O que você recebe | Um fluxo de bytes, sem divisões | Pacotes inteiros |
| Precisa conectar antes? | Sim | Não |
| Regula a velocidade sozinho? | Sim | Não, isso fica com você |

A linha do fluxo engana muita gente. No TCP, duas mensagens de 10 bytes podem chegar como uma leitura de 20, ou como 7 e 13. É preciso mandar o tamanho antes de cada uma. No UDP, o que saiu junto chega junto ou não chega.

A última linha é uma responsabilidade: quem usa UDP precisa controlar quanto envia, para não entupir a conexão do jogador.

## De que tamanho é um pacote

Cada trecho da internet aceita pacotes até certo tamanho, em geral perto de 1.500 bytes. Um UDP maior é cortado em pedaços, e perder um pedaço perde tudo. Por isso os jogos costumam ficar abaixo de **1.200 bytes** por pacote, com folga.

> [!nao] E o QUIC?
>
> O QUIC é um protocolo mais novo, feito em cima do UDP e usado pelo HTTP/3. Ele tem várias filas independentes, então uma perda só atrasa a fila dela. Também tem um modo sem garantia, para dados que envelhecem. Para entender um jogo por dentro, UDP com confirmação feita por você ainda é o melhor começo.

> [!atencao] TCP não é proibido
>
> Muitos jogos lançados usam TCP e funcionam bem: cartas, turnos, estratégia lenta. Troque por UDP quando a espera por pacotes perdidos aparecer na tela, e não por costume.
