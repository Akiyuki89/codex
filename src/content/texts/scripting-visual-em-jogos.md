> [!definicao]
>
> No **scripting visual**, a regra é montada com **caixas** (os nós) ligadas por **fios**. Cada caixa faz uma coisa: esperar um acontecimento, perguntar, agir. O exemplo mais conhecido são os **Blueprints** da Unreal. O computador não executa o desenho, e sim uma **lista de caixas** guardada em um arquivo.

> [!analogia] Os canos transparentes
>
> Na oficina há um brinquedo de água com canos transparentes. Você abre a torneira e **vê** a água correr: passa pelo registro, chega à bifurcação e escolhe um lado. Quem nunca estudou encanamento aponta com o dedo onde ela parou. Com trezentos canos cruzados na mesma parede, já ninguém entende nada.

```animacao
canos-transparentes-cpp
```

## Dois tipos de fio

| Fio | Carrega | Na porta do Faísca |
| --- | --- | --- |
| Execução | A vez: "agora é você" | Ao tocar → Se → Abrir |
| Dados | Um valor | Baterias → a pergunta "são 3 ou mais?" |

O fio de execução é **empurrado**: uma caixa termina e chama a seguinte. O de dados é **puxado**: a pergunta precisa de um número e vai buscá-lo na hora.

## O desenho por baixo

O editor grava isto. Cada caixa tem um número, um tipo e o número de quem vem depois:

```json porta.json
{
  "inicio": 1,
  "nos": {
    "1": { "tipo": "ao_tocar", "depois": 2 },
    "2": { "tipo": "se", "entrada": 5, "sim": 3, "nao": 4 },
    "3": { "tipo": "abrir_porta", "depois": 7 },
    "4": { "tipo": "dizer", "texto": "Faltam baterias" },
    "5": { "tipo": "maior_ou_igual", "a": 6, "b": 3 },
    "6": { "tipo": "baterias" },
    "7": { "tipo": "dizer", "texto": "Clic!" }
  }
}
```

Os campos `depois`, `sim` e `nao` são fios de execução. O `entrada` da caixa 2 e o `a` da 5 são fios de dados. O `b` é um valor escrito na própria caixa.

## Quem executa

```cpp grafo.h
#pragma once
#include <format>
#include <functional>
#include <map>
#include <stdexcept>
#include <string>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

struct Mundo { int baterias = 0; bool portaAberta = false; std::function<void(const std::string&)> dizer; };

class Grafo {
  json nos;
  int inicio;

  // Dados: puxa o valor, caixa por caixa.
  int valor(int id, const Mundo& m, int fundo = 0) const {
    if (fundo > 32) throw std::runtime_error("os fios de dados dão a volta");
    const json& n = no(id);
    const std::string tipo = n.at("tipo");
    if (tipo == "baterias") return m.baterias;
    if (tipo == "maior_ou_igual") return valor(n.at("a"), m, fundo + 1) >= n.at("b").get<int>();
    throw std::runtime_error(std::format("a caixa {} ({}) não devolve valor", id, tipo));
  }
  const json& no(int id) const {
    auto it = nos.find(std::to_string(id));
    if (it == nos.end()) throw std::runtime_error(std::format("fio solto: não existe a caixa {}", id));
    return *it;
  }
public:
  explicit Grafo(const json& j) : nos(j.at("nos")), inicio(j.at("inicio")) {}

  // Execução: cada caixa faz a sua parte e diz quem é a próxima.
  std::string rodar(Mundo& m) const {
    std::string caminho;
    int passos = 0;
    for (int id = inicio; id != 0;) {
      if (++passos > 1000) throw std::runtime_error("mil passos: há um laço sem fim");
      const json& n = no(id);
      const std::string tipo = n.at("tipo");
      caminho += std::format("{}{}", caminho.empty() ? "" : " > ", id);
      if (tipo == "se") { id = valor(n.at("entrada"), m) ? n.value("sim", 0) : n.value("nao", 0); continue; }
      if (tipo == "abrir_porta") m.portaAberta = true;
      else if (tipo == "dizer") m.dizer(n.at("texto"));
      else if (tipo != "ao_tocar") throw std::runtime_error(std::format("caixa {}: tipo \"{}\" desconhecido", id, tipo));
      id = n.value("depois", 0);
    }
    return caminho;
  }
};
```

```cpp porta.cpp
#include <fstream>
#include <print>
#include "grafo.h"

int main() {
  json j = json::parse(std::ifstream("porta.json"));
  Grafo g(j);
  for (int baterias : {1, 4}) {
    Mundo m{baterias, false, [](const std::string& t) { std::println("  \"{}\"", t); }};
    std::println("com {} baterias:", baterias);
    std::string caminho = g.rodar(m);
    std::println("  caixas: {}   porta {}", caminho, m.portaAberta ? "aberta" : "fechada");
  }
  j["nos"]["7"]["depois"] = 3;                                   // alguém ligou o fio de volta
  Mundo m{4, false, [](const std::string&) {}};
  try { Grafo(j).rodar(m); } catch (const std::exception& e) { std::println("erro: {}", e.what()); }
}
```

```bash
g++ -std=c++23 -Wall -Wextra porta.cpp -o porta && ./porta
```

```text saída
com 1 baterias:
  "Faltam baterias"
  caixas: 1 > 2 > 4   porta fechada
com 4 baterias:
  "Clic!"
  caixas: 1 > 2 > 3 > 7   porta aberta
erro: mil passos: há um laço sem fim
```

O `caminho` é o que o editor usa para **acender os fios** por onde a execução passou. Essa é a maior vantagem do formato: a pessoa vê onde parou.

Este executor procura o tipo pelo nome a cada passo, o que é lento. Ferramentas de verdade convertem o grafo antes, em uma lista compacta de instruções como a de [Uma máquina virtual pequena](/conceitos/uma-maquina-virtual-pequena), ou até em C++.

## Quando usar

| Vai bem | Vai mal |
| --- | --- |
| Porta, alavanca, gatilho de fase | Fórmulas: dez caixas para `a * b + c / 2` |
| Sequência de uma cena | Algoritmos com laços dentro de laços |
| Materiais e efeitos | Regra compartilhada por muitos objetos |
| Protótipo na mão do designer | Comparar duas versões no Git |

A última linha pesa em equipe. Se o arquivo é binário, como nos Blueprints, duas pessoas não conseguem editar o mesmo grafo e juntar depois. Combinem quem mexe em qual, com trava de arquivo.

## Dividir o trabalho com o C++

A receita que mais dá certo: **peças em C++, montagem no visual**. O programador escreve a caixa "Lançar gancho", rápida e testada. A designer liga essa caixa ao botão, ao som e à câmera.

Três sinais de que um grafo deve virar código:

1. Não cabe na tela sem afastar.
2. Roda todo quadro para muitos objetos.
3. Alguém já tem medo de mexer nele.

> [!nao] Antes de escrever o seu
>
> Um editor de caixas dá muito trabalho: arrastar, ligar, desfazer, copiar. Existem bibliotecas para o Dear ImGui, como a imnodes e a imgui-node-editor. Se o seu caso é comportamento de inimigo, uma [árvore de comportamento](/conceitos/arvores-de-comportamento-em-jogos) pode resolver com menos trabalho.

> [!atencao] Não precisa saber programar?
>
> O desenho tira a pontuação do caminho. A lógica continua: condição, ordem, caso esquecido. Ensine os designers a dividir em partes pequenas e a dar nome às coisas, como se faz com código.
