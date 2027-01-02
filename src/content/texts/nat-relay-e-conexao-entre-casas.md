> [!definicao]
>
> **NAT** é o que o roteador faz para toda a casa usar **um** endereço de internet: ele troca o endereço de quem sai e anota, para saber a quem entregar a resposta. O efeito colateral é que ninguém de fora consegue **começar** uma conversa. Um **relay** é um servidor no meio que repassa os pacotes entre duas casas.

> [!analogia] O ramal da firma
>
> Você trabalha em uma firma com um **telefone só** para fora e um ramal em cada mesa. Quando **você** liga, a telefonista anota: "a mesa 12 está falando com a padaria". Se a padaria retornar, ela passa para a 12. Mas se um desconhecido liga pedindo "a pessoa da mesa", ela não sabe quem é e desliga.

```animacao
ramal-da-firma-cpp
```

## Um roteador de brinquedo

Este programa imita dois roteadores. Cada um troca o endereço de quem sai e só deixa entrar quem já foi chamado de dentro. Os endereços são das faixas reservadas para exemplos:

```cpp nat.cpp
#include <map>
#include <optional>
#include <print>
#include <set>
#include <string>
#include <utility>

class Roteador {
  std::string ipDaCasa;
  bool portaPorDestino;                                    // o tipo difícil: muda a porta a cada destino
  int proxima = 40001;
  std::map<std::string, int> caderno;                      // quem saiu -> porta usada
  std::set<std::pair<int, std::string>> chamados;          // porta e destino já chamado de dentro
 public:
  Roteador(std::string ip, bool dificil) : ipDaCasa(std::move(ip)), portaPorDestino(dificil) {}

  std::string sair(const std::string& aparelho, const std::string& destino) {
    const std::string chave = portaPorDestino ? aparelho + destino : aparelho;
    if (!caderno.contains(chave)) caderno[chave] = proxima++;
    chamados.insert({caderno[chave], destino});
    return ipDaCasa + ":" + std::to_string(caderno[chave]);
  }
  bool deixaEntrar(const std::string& paraOnde, const std::string& deQuem) const {
    const auto dois = paraOnde.find(':');
    return chamados.contains({std::stoi(paraOnde.substr(dois + 1)), deQuem});
  }
};

void juntar(const char* titulo, bool betoDificil) {
  Roteador ana("198.51.100.7", false), beto("203.0.113.9", betoDificil);
  const std::string servidor = "192.0.2.1:3478";
  std::println("{}", titulo);

  // 1. Cada um fala com o servidor, que enxerga o endereço de fora.
  const std::string a = ana.sair("pc-ana:5000", servidor), b = beto.sair("pc-beto:5000", servidor);
  std::println("  o servidor vê Ana em {} e Beto em {}", a, b);

  // 2. Ana tenta primeiro. Beto ainda não chamou ninguém.
  const std::string anaSai = ana.sair("pc-ana:5000", b);
  std::println("  Ana -> Beto: {}", beto.deixaEntrar(b, anaSai) ? "entrou" : "barrado");

  // 3. Beto tenta. O roteador da Ana já anotou a chamada para ele.
  const std::string betoSai = beto.sair("pc-beto:5000", a);
  std::println("  Beto -> Ana, saindo de {}: {}", betoSai, ana.deixaEntrar(a, betoSai) ? "entrou" : "barrado");
  std::println("  Ana -> Beto de novo: {}", beto.deixaEntrar(b, anaSai) ? "entrou" : "barrado");
}

int main() {
  juntar("dois roteadores comuns", false);
  juntar("Beto em uma rede difícil", true);
}
```

```bash
g++ -std=c++23 -Wall -Wextra nat.cpp -o nat && ./nat
```

```text saída
dois roteadores comuns
  o servidor vê Ana em 198.51.100.7:40001 e Beto em 203.0.113.9:40001
  Ana -> Beto: barrado
  Beto -> Ana, saindo de 203.0.113.9:40001: entrou
  Ana -> Beto de novo: entrou
Beto em uma rede difícil
  o servidor vê Ana em 198.51.100.7:40001 e Beto em 203.0.113.9:40001
  Ana -> Beto: barrado
  Beto -> Ana, saindo de 203.0.113.9:40002: barrado
  Ana -> Beto de novo: barrado
```

No primeiro caso, o pacote da Ana foi barrado, mas **deixou uma anotação** no roteador dela. Quando Beto mandou o dele, a passagem já estava aberta. Dali em diante os dois conversam direto. Em inglês isso se chama *hole punching*, "abrir um furo".

No segundo caso, o roteador do Beto usa uma porta **nova** para cada destino. O endereço que o servidor viu não vale para a Ana, e os dois lados ficam barrados. Só resta o relay.

## Os três caminhos

| Caminho | Como | Quando funciona |
| --- | --- | --- |
| **Abrir a porta** no roteador | O dono da casa configura um encaminhamento | Se ele souber mexer e a operadora der um endereço só dele |
| **Furo** dos dois lados | Um servidor apresenta, e os dois chamam juntos | Boa parte das casas |
| **Relay** | Os dois ligam para um servidor, que repassa | Sempre, porque os dois estão **saindo** |

Muitas operadoras, sobretudo no celular, põem centenas de clientes atrás do mesmo endereço. É o **CGNAT**. Nesse caso não há porta para abrir, e o caminho é o furo ou o relay.

## Os nomes que você vai encontrar

- **STUN:** o servidor que responde "de fora, eu vejo você neste endereço". Gasta quase nada.
- **TURN:** um relay padronizado. Gasta rede, porque toda a conversa passa por ele.
- **ICE:** o roteiro que testa os caminhos em ordem, do melhor para o pior, e fica com o primeiro que serve.

Você não precisa escrever isso. A GameNetworkingSockets e a rede da Steam [já trazem pronto](/conceitos/bibliotecas-enet-gamenetworkingsockets-e-steam).

## Direto ou por relay?

O relay parece o plano ruim, mas muitos jogos o usam **sempre**:

| | Direto | Por relay |
| --- | --- | --- |
| Atraso | O menor, em geral | Um desvio, pequeno se o relay for perto |
| Endereço do jogador | O outro lado fica sabendo | Escondido |
| Custo para você | Nada | A rede de toda a partida |
| Funciona em toda casa | Não | Sim |

Esconder o endereço conta muito entre desconhecidos: evita que alguém irritado descubra a conexão do outro.

> [!nao] Com servidor dedicado, o problema some
>
> Um servidor com endereço público recebe todo mundo, porque cada casa só precisa **sair**. NAT vira assunto quando um jogador hospeda a partida ou no ponto a ponto. O IPv6 dá um endereço a cada aparelho, mas os roteadores continuam barrando quem chega sem ser chamado.

> [!atencao] A anotação vence
>
> O roteador esquece a chamada depois de um tempo sem movimento, às vezes 30 segundos no UDP. Mande um pacotinho vazio a cada 10 ou 15 segundos, mesmo com o jogo em pausa, para a passagem não fechar.
