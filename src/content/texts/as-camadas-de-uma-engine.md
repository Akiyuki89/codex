> [!definicao]
>
> As **camadas** de uma engine são grupos de código empilhados. Embaixo fica o que conversa com o aparelho. No meio, os serviços: desenho, som, física. Em cima, as regras do jogo. Cada camada **usa as de baixo** e não conhece as de cima.

> [!analogia] O palco do show
>
> Primeiro o chão firme. Sobre ele, a estrutura de ferro. Nela se prendem as luzes e as caixas de som. Por último, sobe a banda. A banda **pisa** no palco, mas o palco não sabe se hoje é samba ou rock. Por isso a mesma estrutura recebe uma banda por noite.

```animacao
palco-do-show-cpp
```

## Os andares, de baixo para cima

| Camada | O que mora nela | Exemplo |
| --- | --- | --- |
| Aparelho e sistema | Placa de vídeo, Windows, Linux, console | Não é código seu |
| Plataforma | Janela, entrada, arquivos, relógio, threads | SDL, GLFW |
| Núcleo | Memória, textos, registro de mensagens, matemática | `Vec3`, `registrar()` |
| Recursos | Carregar, guardar e devolver arquivos | Imagens, sons, modelos |
| Serviços | Desenho, física, som, animação, rede | `desenhar(malha)` |
| Cena | Objetos, componentes, quem está dentro de quem | `Entidade` |
| Jogo | Regras, inimigos, telas | `Faisca`, `Aspirador` |

O editor e as ferramentas ficam **ao lado**, usando quase todas as camadas. Nada depende deles.

Nenhuma engine segue esse desenho à risca, e os nomes mudam de uma para outra. O que se mantém é a direção das setas: sempre para baixo.

## Por que só para baixo

Imagine que a camada de desenho inclua `aspirador.h`, porque alguém quis pintar o inimigo de vermelho quando ele está bravo. A partir daí:

- o desenho não serve mais para outro jogo;
- mudar o aspirador obriga a recompilar o desenho;
- o aspirador usa o desenho e o desenho usa o aspirador: um **ciclo**. Nenhum dos dois pode ser testado sozinho.

O conserto é devolver a decisão para quem a conhece. O jogo diz ao desenho "esta malha, com esta cor". O desenho pinta, sem saber que aquilo é raiva.

## Quando o de baixo precisa avisar

Às vezes a informação sobe. A física descobre uma batida, e o jogo precisa tirar uma vida. Ela não chama o jogo pelo nome. Ela oferece um lugar para alguém se inscrever:

```cpp batida.cpp
#include <functional>
#include <print>

namespace fisica {                                   // camada de serviços
struct Batida { int a, b; float forca; };
inline std::function<void(const Batida&)> aoBater = [](const Batida&) {};

void passo() { aoBater({1, 7, 3.5f}); }              // achou uma batida
}

namespace jogo {                                     // camada de cima
int vidas = 3;
void ligar() {
  fisica::aoBater = [](const fisica::Batida& b) {
    if (b.forca > 2) --vidas;
    std::println("objeto {} bateu no {}: vidas {}", b.a, b.b, vidas);
  };
}
}

int main() {
  fisica::passo();                                   // ninguém inscrito: nada acontece
  jogo::ligar();
  fisica::passo();
}
```

```bash
g++ -std=c++23 -Wall -Wextra batida.cpp -o batida && ./batida
```

```text saída
objeto 1 bateu no 7: vidas 2
```

A física compila sem o jogo. Quem conhece os dois lados é só o de cima. A versão maior dessa ideia é o [sistema de eventos da engine](/conceitos/sistema-de-eventos-da-engine).

## Uma regra que a máquina confere

Regra que depende da memória das pessoas dura até a primeira semana de pressa. Dá para conferir com um programa. Este recebe a altura de cada módulo e quem usa quem:

```cpp confere.cpp
#include <map>
#include <print>
#include <string>
#include <vector>

int main() {
  const std::map<std::string, int> andar{
      {"plataforma", 1}, {"nucleo", 2}, {"recursos", 3}, {"desenho", 4},
      {"fisica", 4},     {"cena", 5},   {"jogo", 6}};

  const std::map<std::string, std::vector<std::string>> usa{
      {"nucleo", {"plataforma"}},
      {"recursos", {"nucleo"}},
      {"desenho", {"recursos", "nucleo", "jogo"}},          // alguém teve pressa
      {"fisica", {"nucleo", "desenho"}},                    // para "ver" as caixas
      {"cena", {"desenho", "fisica"}},
      {"jogo", {"cena", "recursos"}}};

  int erros = 0;
  for (const auto& [quem, lista] : usa)
    for (const auto& outro : lista)
      if (andar.at(outro) >= andar.at(quem)) {
        std::println("{} (andar {}) usa {} (andar {})", quem, andar.at(quem), outro, andar.at(outro));
        ++erros;
      }
  std::println("{} setas na direção errada", erros);
  return erros ? 1 : 0;
}
```

```bash
g++ -std=c++23 -Wall -Wextra confere.cpp -o confere && ./confere
```

```text saída
desenho (andar 4) usa jogo (andar 6)
fisica (andar 4) usa desenho (andar 4)
2 setas na direção errada
```

Ele achou duas. A primeira sobe. A segunda vai para o **lado**: dois serviços do mesmo andar que passam a depender um do outro. Para desenhar as caixas da física, o certo é alguém de cima pedir as caixas a ela e entregá-las ao desenho.

Em um projeto de verdade, a lista sai dos próprios arquivos, lendo as linhas `#include`. Se cada camada for uma [biblioteca separada no CMake](/conceitos/organizar-um-projeto-grande-em-cpp), a montagem já falha quando alguém inclui o que não devia.

## Quantas camadas eu preciso?

Para o seu primeiro motor, três resolvem: **plataforma**, **serviços** e **jogo**. Crie outra quando ela resolver um problema que você já tem. Uma camada que só repassa a chamada para a de baixo é mais um arquivo para abrir, sem nada em troca.

> [!atencao] O atalho global
>
> Uma variável `motor` que qualquer arquivo alcança fura todas as camadas de uma vez, e não aparece em nenhum desenho: a física passa a tocar som, o som passa a abrir menu. Passe a cada parte apenas aquilo de que ela precisa, pelo construtor ou pelo parâmetro.
