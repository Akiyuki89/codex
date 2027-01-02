> [!definicao]
>
> Um **socket** (soquete, em português) é a ponta de uma conversa pela rede. O programa pede um ao sistema operacional, amarra a uma **porta** e, a partir daí, envia e recebe bytes por ele.

> [!analogia] O interfone do prédio
>
> O **endereço** da rua leva até o prédio. Lá dentro moram muitas famílias, então você aperta o **número do apartamento**. O endereço IP é o prédio, e a porta é o apartamento. O socket é o aparelho na parede da cozinha: quem mora ali atende só as chamadas daquele número.

```animacao
interfone-do-predio-cpp
```

## Uma classe para cuidar do socket

O Linux e o macOS oferecem as mesmas funções, escritas em C. Elas devolvem um número, que precisa ser fechado depois. Vamos guardar esse número em uma classe que fecha sozinha, com [RAII](/conceitos/raii-em-cpp):

```cpp rede.h
#pragma once
#include <arpa/inet.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>
#include <cstdint>
#include <optional>
#include <stdexcept>
#include <string>
#include <string_view>

using Endereco = sockaddr_in;

inline Endereco nestaMaquina(std::uint16_t porta) {
  Endereco e{};
  e.sin_family = AF_INET;                              // IPv4
  e.sin_addr.s_addr = htonl(INADDR_LOOPBACK);          // 127.0.0.1: esta máquina
  e.sin_port = htons(porta);
  return e;
}

struct Recebido { Endereco de; std::string dados; };

class SoqueteUdp {
  int numero;
 public:
  explicit SoqueteUdp(std::uint16_t porta = 0) : numero(socket(AF_INET, SOCK_DGRAM, 0)) {
    Endereco e = nestaMaquina(porta);                  // porta 0: o sistema escolhe uma livre
    if (numero < 0 || bind(numero, reinterpret_cast<sockaddr*>(&e), sizeof e) < 0) {
      if (numero >= 0) close(numero);
      throw std::runtime_error("não foi possível abrir a porta");
    }
  }
  ~SoqueteUdp() { close(numero); }
  SoqueteUdp(const SoqueteUdp&) = delete;
  SoqueteUdp& operator=(const SoqueteUdp&) = delete;

  std::uint16_t porta() const {
    Endereco e{};
    socklen_t tamanho = sizeof e;
    getsockname(numero, reinterpret_cast<sockaddr*>(&e), &tamanho);
    return ntohs(e.sin_port);
  }
  bool enviar(const Endereco& para, std::string_view dados) {
    return sendto(numero, dados.data(), dados.size(), 0,
                  reinterpret_cast<const sockaddr*>(&para), sizeof para) == ssize_t(dados.size());
  }
  std::optional<Recebido> receber(bool esperar) {
    char caixa[1200];
    Recebido r{};
    socklen_t tamanho = sizeof r.de;
    ssize_t n = recvfrom(numero, caixa, sizeof caixa, esperar ? 0 : MSG_DONTWAIT,
                         reinterpret_cast<sockaddr*>(&r.de), &tamanho);
    if (n < 0) return std::nullopt;                    // nada chegou
    r.dados.assign(caixa, std::size_t(n));
    return r;
  }
};
```

| Função do sistema | O que faz |
| --- | --- |
| `socket(AF_INET, SOCK_DGRAM, 0)` | Pede um socket UDP (`SOCK_STREAM` pediria TCP) |
| `bind` | Reserva a porta para este programa |
| `sendto` | Envia um pacote para um endereço |
| `recvfrom` | Pega um pacote e diz de quem veio |
| `htons`, `ntohs` | Converte a ordem dos bytes entre a máquina e a rede |
| `close` | Devolve o socket |

## Dois programas conversando

O servidor abre uma porta, espera um recado e responde:

```cpp servidor.cpp
#include <cstdio>
#include <print>
#include "rede.h"

int main() {
  SoqueteUdp soquete;
  std::println("servidor na porta {}", soquete.porta());
  std::fflush(stdout);                                 // mostra já, antes de esperar
  for (int i = 0; i < 2; ++i) {
    auto r = soquete.receber(true);                    // fica parado até chegar algo
    if (!r) break;
    std::println("servidor recebeu: {}", r->dados);
    soquete.enviar(r->de, "bem-vindo, " + r->dados);
  }
}
```

O cliente manda o nome e recebe a resposta. Ele não escolhe porta: o sistema dá uma livre, e o servidor responde para ela.

```cpp cliente.cpp
#include <print>
#include "rede.h"

int main(int quantos, char** textos) {
  if (quantos < 3) { std::println("uso: ./cliente PORTA NOME"); return 1; }
  SoqueteUdp soquete;
  soquete.enviar(nestaMaquina(std::uint16_t(std::stoi(textos[1]))), textos[2]);
  if (auto r = soquete.receber(true)) std::println("  cliente recebeu: {}", r->dados);
}
```

Abra dois terminais. No primeiro, rode o servidor e anote a porta que aparece. No segundo, rode o cliente com ela:

```bash
g++ -std=c++23 -Wall -Wextra servidor.cpp -o servidor
g++ -std=c++23 -Wall -Wextra cliente.cpp -o cliente
./servidor
./cliente 40123 Faisca
```

Com dois clientes, um depois do outro:

```text saída
servidor na porta 58368
servidor recebeu: Faisca
servidor recebeu: Pipoca
  cliente recebeu: bem-vindo, Faisca
  cliente recebeu: bem-vindo, Pipoca
```

A porta muda a cada vez, porque pedimos uma livre. Um servidor de verdade usa sempre a mesma, para os jogadores saberem aonde ir.

## No jogo, ninguém pode ficar parado

`receber(true)` para o programa até chegar alguma coisa. Em um jogo a 60 quadros por segundo, isso congela a tela. Com `receber(false)`, a função volta na hora, com ou sem pacote. No começo do quadro, esvazie tudo o que chegou:

```cpp
while (auto r = soquete.receber(false)) tratar(*r);   // pega todos os que já estão na caixa
atualizar(jogo);
desenhar(jogo);
```

O `while` importa. Lendo um pacote por quadro, a caixa enche mais depressa do que esvazia, e o jogo passa a reagir a notícias cada vez mais velhas.

## E no Windows?

A biblioteca se chama Winsock e é quase igual. Este quadro segue a documentação da Microsoft e não foi executado aqui:

| Linux e macOS | Windows |
| --- | --- |
| Nada a preparar | `WSAStartup` no começo e `WSACleanup` no fim |
| `sys/socket.h` e vizinhos | `winsock2.h` e `ws2tcpip.h`, ligando com `ws2_32` |
| `close(numero)` | `closesocket(numero)` |
| `MSG_DONTWAIT` | `ioctlsocket` com `FIONBIO`, uma vez |

Por isso a classe vale a pena: a diferença fica em um arquivo só. Bibliotecas como a ENet já fazem [essa parte](/conceitos/bibliotecas-enet-gamenetworkingsockets-e-steam).

> [!nao] Por que 127.0.0.1?
>
> Esse endereço quer dizer "esta máquina aqui". Os pacotes não saem do computador. É o lugar certo para aprender e testar: ninguém de fora alcança o seu programa.

> [!atencao] Acreditar no que chegou
>
> Qualquer programa da rede pode mandar bytes para uma porta aberta. Trate todo pacote como texto de um desconhecido: confira o tamanho e o conteúdo antes de usar. O próximo artigo mostra como.
