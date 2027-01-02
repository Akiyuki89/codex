> [!definicao]
>
> Quando a partida roda na máquina de um jogador, o **anfitrião**, a saída dele acabaria com o jogo. **Migração de anfitrião** é passar a partida para outra pessoa do grupo. **Reconexão** é o caminho de volta para quem caiu: o personagem, os pontos e a vaga continuam lá.

> [!analogia] O dono da bola foi embora
>
> No meio do futebol, o **dono da bola** é chamado para jantar. O jogo só continua se os outros já tiverem combinado: "se ele sair, vale a bola **do mais velho**". Ninguém discute. Lembram o placar, põem a bola no lugar em que ela estava e seguem. E quem foi só beber água volta para o **mesmo time**, e não entra como um jogador a mais.

```animacao
dono-da-bola-cpp
```

## Como saber que alguém caiu

No UDP não existe aviso de desligamento. Uma tomada puxada produz apenas silêncio. Cada lado manda algo várias vezes por segundo, nem que seja um "estou aqui". Passou um tempo sem nada, considera-se queda.

| Silêncio | O que fazer |
| --- | --- |
| 1 segundo | Mostrar o aviso de conexão ruim |
| 5 segundos | Considerar que caiu e guardar a vaga |
| 1 a 2 minutos | Liberar a vaga |

Tempo curto demais expulsa quem teve um soluço no Wi-Fi.

## Escolher o novo anfitrião sem conversar

Com o anfitrião fora, ninguém está no meio para decidir. Cada máquina precisa chegar **sozinha** ao mesmo nome. Para isso, todas usam a mesma lista e a mesma regra. Uma boa: quem tem a foto mais recente da partida e, no empate, quem entrou primeiro.

```cpp eleger.cpp
#include <print>
#include <string>
#include <vector>

struct Membro {
  int ordem;                                   // ordem de chegada: igual em todas as máquinas
  std::string nome;
  bool vivo;
  int ultimaFoto;                              // tick da foto mais nova que ele recebeu
  bool podeHospedar;                           // máquina e conexão aguentam?
};

const Membro* eleger(const std::vector<Membro>& grupo) {
  const Membro* melhor = nullptr;
  for (const Membro& m : grupo) {
    if (!m.vivo || !m.podeHospedar) continue;
    if (!melhor || m.ultimaFoto > melhor->ultimaFoto ||
        (m.ultimaFoto == melhor->ultimaFoto && m.ordem < melhor->ordem))
      melhor = &m;
  }
  return melhor;
}

int main() {
  std::vector<Membro> grupo{{1, "Ana", false, 900, true},      // a anfitriã, que caiu
                            {2, "Beto", true, 897, true},
                            {3, "Caio", true, 899, false},     // está no celular
                            {4, "Duda", true, 899, true},
                            {5, "Edu", true, 899, true}};
  if (const Membro* m = eleger(grupo)) {
    std::println("todos escolhem: {}", m->nome);
    for (const Membro& o : grupo)
      if (o.vivo) std::println("  {} estava no tick {}, recomeça no {}", o.nome, o.ultimaFoto, m->ultimaFoto);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra eleger.cpp -o eleger && ./eleger
```

```text saída
todos escolhem: Duda
  Beto estava no tick 897, recomeça no 899
  Caio estava no tick 899, recomeça no 899
  Duda estava no tick 899, recomeça no 899
  Edu estava no tick 899, recomeça no 899
```

Antes de escolher, cada um conta aos outros qual é a última foto que tem. É preciso que os jogadores já saibam como falar entre si, direto ou pelo [relay](/conceitos/nat-relay-e-conexao-entre-casas). Descobrir isso depois que o anfitrião sumiu é tarde.

O novo anfitrião recria o servidor com aquela foto. Um instante de jogo se perde, e a tela mostra uma pausa com contagem. Recomeçar sem aviso faria todos morrerem parados.

O que **não** vai nas fotos também não sobrevive: a memória dos inimigos, um sorteio já feito, uma missão pela metade. Liste isso e mande ao grupo de vez em quando.

## A volta de quem caiu

Quando alguém entra, o servidor lhe dá um **bilhete**: um número grande e sorteado, que só os dois conhecem. Para voltar, a pessoa mostra o bilhete:

```cpp voltar.cpp
#include <cstdint>
#include <print>
#include <random>
#include <string>
#include <vector>

struct Vaga {
  std::string nome;
  std::uint64_t bilhete;
  int pontos = 0, ultimoSinal = 0;
  bool ligado = true;
};

class Sala {
  std::vector<Vaga> vagas;
  std::random_device acaso;                                  // sorteio do sistema, sem semente
 public:
  static constexpr int caiu = 5, guarda = 60;                // segundos

  std::uint64_t entrar(const std::string& nome, int agora) {
    const std::uint64_t b = std::uint64_t(acaso()) << 32 | acaso();
    vagas.push_back({nome, b, 0, agora});
    return b;
  }
  void pontuar(const std::string& nome, int n) { for (Vaga& v : vagas) if (v.nome == nome) v.pontos += n; }
  void conferir(int agora) {
    std::erase_if(vagas, [&](const Vaga& v) { return agora - v.ultimoSinal > guarda; });
    for (Vaga& v : vagas)
      if (v.ligado && agora - v.ultimoSinal > caiu) { v.ligado = false; std::println("{:>3} s: {} caiu, vaga guardada", agora, v.nome); }
  }
  std::string voltar(std::uint64_t bilhete, int agora) {
    for (Vaga& v : vagas)
      if (v.bilhete == bilhete) {
        v.ligado = true;
        v.ultimoSinal = agora;
        return v.nome + " de volta, com " + std::to_string(v.pontos) + " pontos";
      }
    return "bilhete desconhecido ou vencido";
  }
};

int main() {
  Sala sala;
  const std::uint64_t ana = sala.entrar("Ana", 0);
  sala.pontuar("Ana", 7);
  sala.conferir(3);
  sala.conferir(6);
  std::println(" 20 s: {}", sala.voltar(12345, 20));          // alguém chutou um número
  std::println(" 20 s: {}", sala.voltar(ana, 20));
  sala.conferir(90);                                          // sumiu de novo, por 70 s
  std::println(" 90 s: {}", sala.voltar(ana, 90));
}
```

```bash
g++ -std=c++23 -Wall -Wextra voltar.cpp -o voltar && ./voltar
```

```text saída
  6 s: Ana caiu, vaga guardada
 20 s: bilhete desconhecido ou vencido
 20 s: Ana de volta, com 7 pontos
 90 s: bilhete desconhecido ou vencido
```

Na volta, a pessoa recebe a **foto completa**, como se estivesse entrando agora, e depois as diferenças de sempre.

Não identifique quem volta pelo endereço de rede. Quem troca do Wi-Fi para o celular volta com outro endereço, e duas pessoas da mesma casa podem ter o mesmo.

## Enquanto ela está fora

| Jogo | O personagem de quem caiu |
| --- | --- |
| Cooperativo | Fica parado e protegido, ou um robô o conduz |
| Um contra um | A partida pausa por até uns 30 segundos |
| Equipes, com ranking | Continua em jogo, e a pessoa pode voltar a qualquer momento |
| Festa, partidas curtas | Sai, e entra na próxima rodada |

> [!nao] Dá para evitar tudo isso?
>
> Com um [servidor dedicado](/conceitos/servidores-dedicados-na-nuvem), a migração deixa de existir, e sobra só a reconexão. Por isso muitos jogos pequenos preferem não migrar: avisam "o anfitrião saiu", salvam o progresso de todos e voltam ao menu. É uma escolha honesta.

> [!atencao] Dois anfitriões
>
> Se a rede do grupo se dividir ao meio, cada metade acha que a outra caiu e elege o seu. Exija que o novo anfitrião tenha mais da metade do grupo. A metade menor volta ao menu, em vez de virar uma partida paralela.
