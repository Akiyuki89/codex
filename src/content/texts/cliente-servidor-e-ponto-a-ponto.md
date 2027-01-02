> [!definicao]
>
> No modelo **cliente-servidor**, cada jogador conversa com uma máquina central, que junta tudo e conta o resultado. No **ponto a ponto** (em inglês, *peer-to-peer* ou P2P), não há centro: cada máquina conversa com todas as outras.

> [!analogia] Marcar o futebol de sábado
>
> Dez amigos querem marcar um jogo. Se **cada um ligar para todos**, são 45 telefonemas, e ainda sai um achando que é às quatro e outro às cinco. Se todos ligarem para o **Beto**, são nove telefonemas e uma resposta só. Em troca, tudo depende do Beto: se ele não atende, não tem jogo.

```animacao
futebol-de-sabado-cpp
```

## Conte as conexões

Com n jogadores, o servidor tem n conexões. No ponto a ponto são n × (n − 1) ÷ 2: cada um liga para os outros, e dividimos por dois porque A com B e B com A são a mesma ligação.

O programa compara também o que cada **jogador** precisa enviar. Cada estado ocupa 20 bytes, mais os 28 de endereçamento, 60 vezes por segundo:

```cpp conexoes.cpp
#include <print>

int main() {
  const int estado = 20, endereco = 28, porSegundo = 60;
  auto kb = [&](int bytes) { return bytes * porSegundo / 1000.0; };

  std::println("          conexões     |  cada jogador envia  | servidor");
  std::println("jogadores   C-S   P2P  |    C-S        P2P    |  envia");
  for (int n : {2, 4, 8, 16, 32}) {
    const int ligacoes = n * (n - 1) / 2;
    const int comServidor = endereco + estado;                  // manda uma vez, para o centro
    const int semServidor = (n - 1) * (endereco + estado);      // manda uma vez para cada um
    const int servidor = n * (endereco + n * estado);           // conta tudo para todos
    std::println("{:>6}  {:>6} {:>5}  | {:>5.1f} KB/s {:>6.1f} KB/s | {:>7.1f} KB/s",
                 n, n, ligacoes, kb(comServidor), kb(semServidor), kb(servidor));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra conexoes.cpp -o conexoes && ./conexoes
```

```text saída
          conexões     |  cada jogador envia  | servidor
jogadores   C-S   P2P  |    C-S        P2P    |  envia
     2       2     1  |   2.9 KB/s    2.9 KB/s |     8.2 KB/s
     4       4     6  |   2.9 KB/s    8.6 KB/s |    25.9 KB/s
     8       8    28  |   2.9 KB/s   20.2 KB/s |    90.2 KB/s
    16      16   120  |   2.9 KB/s   43.2 KB/s |   334.1 KB/s
    32      32   496  |   2.9 KB/s   89.3 KB/s |  1282.6 KB/s
```

Até quatro jogadores, o ponto a ponto é leve. Com 32, são quase quinhentas conexões, e cada casa envia trinta vezes mais. Lembre que o envio costuma ser a parte mais estreita da internet de uma casa.

No cliente-servidor o jogador envia sempre o mesmo. O peso foi para o servidor, que aguenta melhor. Ainda assim a conta dele cresce depressa, e diminuí-la é assunto de [Área de interesse](/conceitos/area-de-interesse-em-jogos).

## Quem é o servidor?

| Tipo | Onde roda | Vantagem | Preço |
| --- | --- | --- | --- |
| **Dedicado** | Uma máquina só para isso | Justo, estável, difícil de trapacear | Alguém paga a máquina |
| **Anfitrião** (em inglês, *listen server*) | No computador de um jogador | Não custa nada a quem publica | Esse jogador não tem atraso, e se ele sai, acaba |
| **Sem servidor** | Em todos | Menor atraso entre dois vizinhos | Ninguém é o juiz |

No anfitrião, o programa é o mesmo do dedicado. Uma cópia do servidor roda junto com o jogo de uma das pessoas, e ela se conecta a si mesma.

## Como escolher

```ramos
O que o seu jogo precisa?
Competição a sério, com ranking -> Servidor dedicado, com autoridade
Cooperativo entre amigos, até uns 8 -> Anfitrião, com relay para atravessar roteadores
Luta, um contra um, resposta imediata -> Ponto a ponto com rollback
Estratégia com centenas de unidades -> Lockstep: trocar só os comandos
Cartas ou turnos -> Servidor comum, por WebSocket ou HTTPS
```

Cada um desses nomes tem artigo neste módulo: [rollback](/conceitos/rollback-netcode-em-jogos), [lockstep](/conceitos/lockstep-deterministico-em-jogos) e [relay](/conceitos/nat-relay-e-conexao-entre-casas).

## Mesmo sozinho, com servidor

Um conselho que poupa meses: escreva o jogo com servidor desde o primeiro dia, **até no modo de um jogador**. O servidor roda dentro do próprio programa, e as mensagens passam por uma fila na memória no lugar da rede.

```cpp
struct Ligacao {                                  // o jogo não sabe qual está usando
  virtual ~Ligacao() = default;
  virtual void enviar(std::span<const std::uint8_t>) = 0;
  virtual bool receber(std::vector<std::uint8_t>&) = 0;
};
// LigacaoNaMemoria: uma fila. LigacaoUdp: o socket.
```

Transformar em multijogador um jogo pronto, em que qualquer função muda qualquer coisa, quase sempre vira uma reescrita.

> [!atencao] O endereço de casa
>
> No ponto a ponto direto, cada jogador fica sabendo o endereço IP dos outros. Isso revela a região aproximada e abre espaço para incômodo. Com jogadores desconhecidos entre si, passe a conversa por um servidor ou por um relay.
