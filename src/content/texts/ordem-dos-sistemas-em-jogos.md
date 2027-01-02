> [!definicao]
>
> A **ordem dos sistemas** é a sequência em que entrada, física, inteligência, câmera e desenho rodam dentro de um quadro. Como cada um usa o resultado de outro, a mesma lista de sistemas em outra ordem produz **outro jogo**.

> [!analogia] O banho do cachorro
>
> Molhar, ensaboar, enxaguar, secar. São quatro tarefas certas. Agora troque duas: **secar e depois enxaguar**. Ninguém errou o próprio trabalho, e o cachorro saiu molhado. O defeito não está em nenhuma tarefa. Está entre elas.

```animacao
banho-do-cachorro-cpp
```

## Um quadro de atraso

A câmera fica sempre 10 pontos atrás do herói. Veja as duas ordens:

```cpp camera.cpp
#include <functional>
#include <print>
#include <vector>

struct Mundo { int heroi = 0, camera = -10; };

void andar(Mundo& m) { m.heroi += 5; }
void seguir(Mundo& m) { m.camera = m.heroi - 10; }

void jogar(const char* nome, const std::vector<std::function<void(Mundo&)>>& sistemas) {
  Mundo m;
  std::print("{:<15}", nome);
  for (int q = 0; q < 4; ++q) {
    for (const auto& s : sistemas) s(m);
    std::print("  herói na tela: {:>2}", m.heroi - m.camera);
  }
  std::println("");
}

int main() {
  jogar("andar, seguir", {andar, seguir});
  jogar("seguir, andar", {seguir, andar});
}
```

```bash
g++ -std=c++23 -Wall -Wextra camera.cpp -o camera && ./camera
```

```text saída
andar, seguir    herói na tela: 10  herói na tela: 10  herói na tela: 10  herói na tela: 10
seguir, andar    herói na tela: 15  herói na tela: 15  herói na tela: 15  herói na tela: 15
```

Na segunda linha, a câmera persegue a posição do quadro **passado**. Com velocidade constante, isso é só um deslocamento. Quando o herói acelera e freia, o deslocamento muda a cada quadro, e a tela parece tremer.

Guarde o sintoma: se algo está sempre um quadro atrás (a arma que não acompanha a mão, a sombra que chega depois), o problema quase sempre é ordem.

## Uma ordem que funciona

**Dentro de um quadro**

```fluxo
Entrada | O que a pessoa pediu
Inteligência | O que os inimigos decidiram
Movimento e física | Todos andam, batidas são resolvidas
Regras | Dano, baterias, portas, pontos
Animação | A pose certa para o que aconteceu
Hierarquia | Posições globais de pais e filhos
Câmera | Olha para onde o herói terminou
Desenho | Mostra o resultado
```

Não é lei. É um começo que evita os atrasos mais comuns.

## Deixar a máquina calcular

Com cinco sistemas, a lista escrita à mão resolve. Com cinquenta, ninguém lembra por que o 31 vem antes do 32. A saída é cada sistema declarar **o que lê e o que escreve**, e um programa montar a ordem. A regra: se dois disputam o mesmo dado e pelo menos um escreve, eles não podem rodar juntos, e vale a ordem em que foram registrados.

```cpp agenda.cpp
#include <algorithm>
#include <print>
#include <set>
#include <string>
#include <vector>

struct Sistema {
  std::string nome;
  std::set<std::string> le, escreve;
};

bool disputa(const Sistema& a, const Sistema& b) {
  auto cruza = [](const auto& x, const auto& y) {
    return std::ranges::any_of(x, [&](const auto& n) { return y.contains(n); });
  };
  return cruza(a.escreve, b.escreve) || cruza(a.escreve, b.le) || cruza(a.le, b.escreve);
}

int main() {
  const std::vector<Sistema> s{
      {"entrada", {}, {"pedido"}},
      {"inteligencia", {"posicao"}, {"alvo"}},
      {"andar", {"pedido", "alvo"}, {"posicao"}},
      {"veneno", {}, {"vida"}},
      {"camera", {"posicao"}, {"camera"}},
      {"barra de vida", {"vida", "posicao"}, {"tela"}},
      {"musica", {}, {"som"}}};

  // A turma de um sistema é uma depois da última com quem ele disputa.
  std::vector<int> turma(s.size(), 0);
  int ultima = 0;
  for (std::size_t i = 0; i < s.size(); ++i) {
    for (std::size_t j = 0; j < i; ++j)
      if (disputa(s[i], s[j])) turma[i] = std::max(turma[i], turma[j] + 1);
    ultima = std::max(ultima, turma[i]);
  }

  for (int t = 0; t <= ultima; ++t) {
    std::print("turma {}:", t + 1);
    for (std::size_t i = 0; i < s.size(); ++i)
      if (turma[i] == t) std::print(" [{}]", s[i].nome);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra agenda.cpp -o agenda && ./agenda
```

```text saída
turma 1: [entrada] [inteligencia] [veneno] [musica]
turma 2: [andar]
turma 3: [camera] [barra de vida]
```

Os sistemas de uma mesma turma não disputam nada: podem ir cada um para um núcleo do processador. Os de turmas diferentes esperam. O `andar` ficou na segunda porque precisa do pedido e do alvo prontos.

Muitos ECS fazem isso sozinhos, a partir dos componentes de cada sistema. É por essa razão que marcar com `const` o que você só lê faz diferença: dois leitores cabem na mesma turma, dois escritores não. A versão com threads de verdade está em [Dependências entre tarefas](/conceitos/dependencias-entre-tarefas-em-cpp).

## Nascer e morrer no fim

Se o sistema de tiro apaga um inimigo na hora, o sistema seguinte pode estar com ele na mão. O combinado comum é **anotar** e cumprir em um ponto fixo, quando ninguém está percorrendo nada:

```cpp comandos.cpp
#include <algorithm>
#include <print>
#include <vector>

struct Comandos {
  std::vector<int> nascer, morrer;
  void cumprir(std::vector<int>& vivos) {
    std::ranges::sort(morrer);
    morrer.erase(std::ranges::unique(morrer).begin(), morrer.end());      // dois tiros no mesmo alvo
    std::erase_if(vivos, [&](int e) { return std::ranges::binary_search(morrer, e); });
    vivos.append_range(nascer);
    std::println("fim do quadro: {} morreram, {} nasceram, {} vivos", morrer.size(), nascer.size(), vivos.size());
    nascer.clear();
    morrer.clear();
  }
};

int main() {
  std::vector<int> vivos{1, 2, 3, 4};
  Comandos c;
  for (int e : vivos) {                       // percorrer e anotar, sem mexer na lista
    if (e % 2 == 0) c.morrer.push_back(e);
    if (e == 3) c.nascer.push_back(10);
  }
  c.morrer.push_back(2);                      // a explosão também pegou o 2
  c.cumprir(vivos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra comandos.cpp -o comandos && ./comandos
```

```text saída
fim do quadro: 2 morreram, 1 nasceram, 3 vivos
```

O 2 foi condenado duas vezes e morreu uma. Sem o `unique`, as pontuações e os barulhos sairiam dobrados.

> [!nao] Nas engines prontas
>
> A Unity tem uma tela para ordenar scripts, a Unreal tem grupos de *Tick* (antes da física, durante, depois), e a Godot segue a árvore, com prioridades. Quando algo chegar um quadro atrasado, é nesses lugares que se mexe.

> [!atencao] Ordem por acidente
>
> Se a ordem vem de "a sequência em que os objetos foram criados" ou "a ordem alfabética dos arquivos", ela funciona até alguém renomear um arquivo. Escreva a ordem em um lugar só, com o motivo ao lado.
