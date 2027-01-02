> [!definicao]
>
> Estas bibliotecas entregam pronta a **parte de transporte**: conexões, confirmação, reenvio, divisão de mensagens grandes. Você pede "mande isto com garantia" ou "mande isto de qualquer jeito". O que as mensagens querem dizer continua por sua conta.

> [!analogia] Três jeitos de ter a fantasia
>
> Para a festa, dá para **costurar** do zero: sai do seu jeito e leva semanas. Dá para comprar um **molde com tecido cortado** e só montar. Ou **alugar pronta**, com sapato e chapéu, mas apenas na loja daquele bairro. As três vestem. Muda quanto trabalho fica com você e de quem você passa a depender.

```animacao
tres-fantasias-cpp
```

## Lado a lado

| | Sockets, na mão | ENet | GameNetworkingSockets | Steam Networking |
| --- | --- | --- | --- | --- |
| Confirmação e reenvio | Você escreve | Sim | Sim | Sim |
| Mensagem maior que um pacote | Você corta | Sim | Sim | Sim |
| Criptografia | Não | Não | Sim | Sim |
| Passar pelo [NAT](/conceitos/nat-relay-e-conexao-entre-casas) | Não | Não | Sim, com um serviço seu para apresentar | Sim, com relays da Valve |
| Depende de loja | Não | Não | Não | Sim, da Steam |
| Licença | | MIT | BSD de 3 cláusulas | Termos do Steamworks |
| Trabalho para montar | | Pequeno | Maior: traz outras bibliotecas junto | O kit da Steam |

As duas da Valve têm quase a mesma interface. Um jogo pode usar a aberta nos testes e a da Steam na loja, com poucas mudanças.

## Uma conversa com a ENet

Ela tem três peças: o **host** (a sua ponta), o **peer** (o outro lado de uma conexão) e os **eventos**. O servidor e o cliente ficam no mesmo programa, para caber em um exemplo:

```cpp conversa.cpp
#include <enet/enet.h>
#include <memory>
#include <print>
#include <stdexcept>
#include <string_view>

struct FechaHost { void operator()(ENetHost* h) const { enet_host_destroy(h); } };
using Host = std::unique_ptr<ENetHost, FechaHost>;

void enviar(ENetPeer* para, int canal, std::string_view texto, bool confiavel) {
  ENetPacket* p = enet_packet_create(texto.data(), texto.size(), confiavel ? ENET_PACKET_FLAG_RELIABLE : 0);
  if (enet_peer_send(para, enet_uint8(canal), p) < 0) enet_packet_destroy(p);   // enviado, a ENet cuida dele
}

// Trata tudo o que chegou a esta ponta. Espera no máximo 1 ms. Devolve quantas mensagens leu.
int atender(ENetHost* ponta, const char* nome) {
  int lidas = 0;
  ENetEvent e;
  while (enet_host_service(ponta, &e, 1) > 0) {
    if (e.type == ENET_EVENT_TYPE_CONNECT) {
      std::println("{}: conectou", nome);
      enviar(e.peer, 0, std::string_view(nome) == "cliente" ? "oi, sou o Faisca" : "bem-vindo", true);
      enviar(e.peer, 1, "posicao 12 5", false);
    } else if (e.type == ENET_EVENT_TYPE_RECEIVE) {
      std::println("{}: canal {} trouxe \"{}\"", nome, e.channelID,
                   std::string_view(reinterpret_cast<char*>(e.packet->data), e.packet->dataLength));
      enet_packet_destroy(e.packet);
      ++lidas;
    } else if (e.type == ENET_EVENT_TYPE_DISCONNECT) {
      std::println("{}: o outro saiu", nome);
    }
  }
  return lidas;
}

int main() {
  if (enet_initialize() != 0) return 1;
  {
    ENetAddress onde{};
    enet_address_set_host_ip(&onde, "127.0.0.1");                // só esta máquina
    onde.port = ENET_PORT_ANY;                                   // o sistema escolhe uma livre
    Host servidor(enet_host_create(&onde, 8, 2, 0, 0));          // até 8 conexões, 2 canais
    Host cliente(enet_host_create(nullptr, 1, 2, 0, 0));
    if (!servidor || !cliente) throw std::runtime_error("não foi possível criar as pontas");
    enet_socket_get_address(servidor->socket, &onde);            // que porta veio?

    ENetPeer* conexao = enet_host_connect(cliente.get(), &onde, 2, 0);
    int lidas = 0;
    for (int volta = 0; volta < 500 && lidas < 4; ++volta) {     // no jogo, uma volta por quadro
      lidas += atender(servidor.get(), "servidor");
      lidas += atender(cliente.get(), "cliente");
    }
    enet_peer_disconnect_now(conexao, 0);                        // avisa e sai
    for (int volta = 0; volta < 20; ++volta) atender(servidor.get(), "servidor");
  }
  enet_deinitialize();
}
```

```bash
g++ -std=c++23 -Wall -Wextra conversa.cpp -o conversa -lenet && ./conversa
```

```text saída
cliente: conectou
servidor: conectou
servidor: canal 0 trouxe "oi, sou o Faisca"
servidor: canal 1 trouxe "posicao 12 5"
cliente: canal 0 trouxe "bem-vindo"
cliente: canal 1 trouxe "posicao 12 5"
servidor: o outro saiu
```

Cada conexão tem **canais** com ordem própria. O canal 0 foi usado com garantia, e o 1 sem. Uma espera no primeiro não segura o segundo, o que resolve o [engarrafamento do TCP](/conceitos/tcp-e-udp-em-jogos).

Repare em quem é dono do pacote. Depois de `enet_peer_send` dar certo, ele é da ENet. O que chega em um evento é seu, e precisa de `enet_packet_destroy`.

## Como escolher

```ramos
O que você vai publicar?
Aprendizado, rede local, servidor próprio -> ENet
Jogo na Steam, amigos se convidando -> Steam Networking Sockets
Várias lojas, com criptografia, sem depender de uma -> GameNetworkingSockets
Navegador -> WebSocket ou WebRTC, porque página não abre UDP direto
Já usa Unreal, Unity ou Godot -> A rede da própria engine
```

A documentação da Steam recomenda as interfaces novas, `ISteamNetworkingSockets` e `ISteamNetworkingMessages`. A antiga, `ISteamNetworking`, está marcada como ultrapassada: se um tutorial usa essa, ele é velho.

As duas da Valve estão aqui pela documentação. Só o exemplo da ENet foi executado.

## Uma parede entre o jogo e a biblioteca

Você pode trocar de ideia. Deixe a escolha em um arquivo só:

```cpp
class Transporte {
 public:
  virtual ~Transporte() = default;
  virtual void enviar(int para, std::span<const std::uint8_t> dados, bool confiavel) = 0;
  virtual std::optional<Mensagem> receber() = 0;
};
```

Uma versão usa a ENet, outra a Steam, e uma terceira usa a [rede ruim](/conceitos/simular-rede-ruim-em-jogos) na memória, para testes.

> [!nao] E a criptografia com a ENet?
>
> As mensagens dela viajam abertas: alguém na mesma rede pode ler. Posições não são segredo. Senhas e compras são, e devem ir por HTTPS. Se o jogo tem conversa entre jogadores, prefira uma biblioteca que já criptografa.

> [!atencao] A biblioteca não faz o multijogador
>
> Depois de instalar qualquer uma, ainda falta tudo o que este módulo ensina: autoridade, fotos, predição, interpolação. Elas resolvem a viagem da mensagem, e não o que ela significa.
