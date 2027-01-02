> [!definicao]
>
> **Gerar uma masmorra** é criar, por conta, um mapa fechado de **salas** ligadas por **corredores**, diferente a cada partida. O gerador precisa garantir que dá para andar por tudo e que o percurso tem começo, fim e escolhas.

> [!analogia] A casa de bonecas de caixas
>
> Seu Tião faz casas de bonecas com **caixas de sapato**. Espalha as caixas na mesa sem encostar uma na outra. Depois usa tiras de papelão como **corredores**, gastando o mínimo: liga cada caixa à mais próxima já ligada. Com todas presas, acrescenta uma ou duas tiras, para a boneca poder dar a volta em vez de ir e voltar pelo mesmo lugar.

```animacao
casa-de-caixas-cpp
```

## As quatro etapas

```cpp masmorra.h
#pragma once
#include <algorithm>
#include <cstdlib>
#include <random>
#include <string>
#include <utility>
#include <vector>

struct Sala {
  int x, y, l, a;
  int cx() const { return x + l / 2; }
  int cy() const { return y + a / 2; }
  bool encosta(const Sala& o) const { return x - 2 < o.x + o.l && o.x - 2 < x + l && y - 1 < o.y + o.a && o.y - 1 < y + a; }
};

struct Masmorra {
  static constexpr int L = 72, A = 21;
  std::mt19937 motor;
  std::vector<Sala> salas;
  std::vector<std::pair<int, int>> corredores;
  std::vector<std::string> mapa{A, std::string(L, ' ')};

  explicit Masmorra(unsigned semente) : motor(semente) { criarSalas(); ligar(); cavar(); }
  int entre(int a, int b) { return a + int(motor() % unsigned(b - a + 1)); }
  int longe(int i, int j) const {
    const Sala &p = salas[std::size_t(i)], &q = salas[std::size_t(j)];
    return std::abs(p.cx() - q.cx()) + 2 * std::abs(p.cy() - q.cy());
  }

  void criarSalas() {                                          // 1. tenta muitas, aceita as que cabem
    for (int t = 0; t < 200 && salas.size() < 11; ++t) {
      Sala s{0, 0, entre(7, 13), entre(3, 5)};
      s.x = entre(1, L - s.l - 1);
      s.y = entre(1, A - s.a - 1);
      if (std::ranges::none_of(salas, [&](const Sala& o) { return s.encosta(o); })) salas.push_back(s);
    }
  }
  void ligar() {                                               // 2. Prim: sempre a sala solta mais próxima
    const int n = int(salas.size());
    std::vector<int> dentro{0};
    while (int(dentro.size()) < n) {
      std::pair<int, int> melhor{-1, -1};
      for (int i : dentro)
        for (int j = 0; j < n; ++j)
          if (!std::ranges::contains(dentro, j) && (melhor.first < 0 || longe(i, j) < longe(melhor.first, melhor.second))) melhor = {i, j};
      corredores.push_back(melhor);
      dentro.push_back(melhor.second);
    }
    for (int extra = 0; extra < 2; ++extra) {                  // 3. duas voltas a mais
      const int i = entre(0, n - 1), j = entre(0, n - 1);
      if (i != j) corredores.push_back({i, j});
    }
  }
  void cavar() {                                               // 4. do papel para o mapa
    for (const Sala& s : salas)
      for (int y = s.y; y < s.y + s.a; ++y)
        for (int x = s.x; x < s.x + s.l; ++x) casa(x, y) = '.';
    for (auto [i, j] : corredores) {
      const Sala &p = salas[std::size_t(i)], &q = salas[std::size_t(j)];
      for (int x = std::min(p.cx(), q.cx()); x <= std::max(p.cx(), q.cx()); ++x) abrir(x, p.cy());
      for (int y = std::min(p.cy(), q.cy()); y <= std::max(p.cy(), q.cy()); ++y) abrir(q.cx(), y);
    }
  }
  char& casa(int x, int y) { return mapa[std::size_t(y)][std::size_t(x)]; }
  void abrir(int x, int y) { if (casa(x, y) == ' ') casa(x, y) = ','; }

  std::vector<int> passosDesde(int inicio) const {             // quantos corredores até cada sala
    std::vector<int> d(salas.size(), -1), fila{inicio};
    d[std::size_t(inicio)] = 0;
    for (std::size_t k = 0; k < fila.size(); ++k)
      for (auto [i, j] : corredores)
        for (auto [a, b] : {std::pair(i, j), std::pair(j, i)})
          if (a == fila[k] && d[std::size_t(b)] < 0) { d[std::size_t(b)] = d[std::size_t(a)] + 1; fila.push_back(b); }
    return d;
  }
};
```

A segunda etapa é a **árvore geradora mínima**: o jeito mais barato de ligar todos sem formar voltas. O algoritmo, de Prim, está em [Kruskal e Prim](/conceitos/kruskal-e-prim).

## Entrada, saída e o resto

A entrada é uma sala qualquer. A saída é a mais **distante em passos**, e não em linha reta:

```cpp gerar.cpp
#include <print>
#include "masmorra.h"

int main() {
  Masmorra m(12);
  const auto passos = m.passosDesde(0);
  const int saida = int(std::ranges::max_element(passos) - passos.begin());
  m.casa(m.salas[0].cx(), m.salas[0].cy()) = 'E';
  for (int i = 1; i < int(m.salas.size()); ++i) {
    const Sala& s = m.salas[std::size_t(i)];
    const int ligacoes = int(std::ranges::count_if(m.corredores, [&](auto c) { return c.first == i || c.second == i; }));
    m.casa(s.cx(), s.cy()) = i == saida ? 'S' : ligacoes == 1 ? '$' : char('0' + passos[std::size_t(i)]);
  }
  for (const auto& l : m.mapa) std::println("{}", l);
  std::println("{} salas, {} corredores, saída a {} passos da entrada", m.salas.size(), m.corredores.size(), passos[std::size_t(saida)]);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra gerar.cpp -o gerar && ./gerar
```

```text saída
                                                                        
                          ...........           ............            
                          .....$.....           ............            
                ,,,,,,,,,,...........,,,,,,,,,,,......3.....            
          .............        ,                ............            
          .............        ,                      ,                 
          ......3......        ,                      ,                 
          .............  ........     ..........      ,   .......       
             ,  ,        ........,,,,,.....1....      ,   .......       
             ,  ,,,,,,,,,....2...     ..........,,,,,,,,,,...2...       
        ..........       ........          ,              .......       
        .....4....       ........          ,                 ,          
        ..........                         ,                 ,          
        ,                                  ,                 ,          
  .............                          ............        ,          
  .............     ...........          ............        ,          
  ......5......,,,,,...........          ......E.....,,,,,,,,,          
  .............     .....S.....          ............  ...........      
  .............     ...........                        .....1.....      
                    ...........                        ...........      
                                                                        
11 salas, 12 corredores, saída a 6 passos da entrada
```

`E` é a entrada, `S` a saída. O número de cada sala diz a quantos corredores ela está da entrada, e serve de **dificuldade**: inimigos mais fortes nas salas de número maior.

O `$` marca salas com uma ligação só, um beco sem saída. É o lugar natural do tesouro: quem se desvia do caminho merece achar algo.

## Por que as voltas

Uma árvore pura tem um caminho só entre duas salas. O jogador bate no fim de um corredor e volta pisando no mesmo chão. Uma ou duas ligações a mais criam **atalhos**, rotas de fuga e a chance de surpreender um inimigo por trás. Voltas demais, porém, e nada mais parece um percurso.

## Outros métodos

| Método | Resultado |
| --- | --- |
| **Salas soltas**, o deste artigo | Espalhado e irregular |
| **Cortes sucessivos** (BSP) | Divide o mapa ao meio, e de novo, e põe uma sala em cada fatia: enche bem, parece um prédio |
| **Andarilho bêbado** | Um ponto caminha ao acaso cavando: cavernas tortas |
| **Peças prontas** | Salas feitas à mão que se encaixam pelas portas: mais bonito, mais trabalho |
| **Grafo primeiro** | Decide a história (chave, porta, chefe) e só depois põe as salas |

Muitos jogos misturam: salas feitas à mão, escolhidas e ligadas pelo programa.

> [!nao] E se não couber?
>
> O laço tenta 200 vezes e para. Com salas grandes demais, podem sair quatro em vez de onze. Confira o total no fim e, se for pouco, tente outra [semente](/conceitos/sementes-e-resultados-repetiveis). Nunca escreva um laço que só termina "quando couber".

> [!atencao] Todas as salas iguais
>
> Um gerador que só sorteia tamanhos produz infinitos mapas com a mesma cara. Dê um papel a cada sala: descanso, emboscada, enigma, loja, vista bonita. O jogador se lembra do que **aconteceu** na sala, e não das medidas dela.
