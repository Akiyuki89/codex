> [!definicao]
>
> **Tiled** e **LDtk** são **editores de mapas** 2D prontos. Você pinta a fase com ladrilhos, põe portas e inimigos, e salva. O jogo lê o arquivo. Os dois têm código aberto e gravam em JSON, que qualquer linguagem entende.

> [!analogia] A batalha naval
>
> No jogo de papel, o tabuleiro é uma grade: "**C4, água**", "**B2, navio**". Ninguém manda o desenho pelo telefone. Diz a casa e o que há nela, e o outro redesenha igual. Um arquivo de mapa é essa conversa: uma lista de casas com um número, e uma legenda do que cada número quer dizer.

```animacao
batalha-naval-cpp
```

## Qual escolher

| | Tiled | LDtk |
| --- | --- | --- |
| Ponto forte | Aceita quase tudo: hexágonos, isométrico, camadas de objetos | Regras que escolhem o ladrilho sozinhas |
| Objetos do jogo | Propriedades livres, com classes | Entidades definidas antes, com campos tipados |
| Arquivo | `.tmx` (XML) ou `.tmj` (JSON) | `.ldtk` (JSON) |
| Vários mapas | Um arquivo por mapa, unidos por um "mundo" | Todas as fases em um projeto |

Comece pelo que tiver o jeito do seu jogo. Trocar depois custa pouco, **se** o jogo não depender do formato. Por isso o código abaixo traduz os dois para o mesmo `Mapa`.

## O arquivo do Tiled

Este exemplo foi escrito à mão, seguindo a documentação do formato, assim como o do LDtk, mais abaixo. Um arquivo salvo pelo programa traz mais campos:

```json sala.tmj
{ "type": "map", "version": "1.10", "orientation": "orthogonal", "renderorder": "right-down",
  "width": 6, "height": 3, "tilewidth": 16, "tileheight": 16, "infinite": false,
  "tilesets": [ { "firstgid": 1, "source": "chao.tsj" }, { "firstgid": 101, "source": "moveis.tsj" } ],
  "layers": [
    { "name": "chao", "type": "tilelayer", "width": 6, "height": 3,
      "data": [ 0, 0, 0, 0, 0, 0,
                0, 0, 102, 2147483750, 0, 0,
                1, 1, 1, 1, 1, 1 ] },
    { "name": "coisas", "type": "objectgroup", "objects": [
      { "id": 1, "name": "inicio", "type": "faisca", "x": 8, "y": 24, "point": true },
      { "id": 2, "name": "saida", "type": "porta", "x": 80, "y": 16, "width": 16, "height": 16,
        "properties": [ { "name": "baterias", "type": "int", "value": 3 } ] } ] } ] }
```

O número de cada casa é **global**: 0 é vazio; de 1 a 100 é o primeiro conjunto; de 101 em diante, o segundo. Tire o `firstgid` para saber qual ladrilho é, dentro do conjunto.

E aquele 2147483750? É 102 com um **bit ligado lá no alto**, que quer dizer "virado na horizontal". Os quatro bits de cima são avisos, e precisam ser apagados antes de usar o número.

## O arquivo do LDtk

```json casa.ldtk
{ "jsonVersion": "1.5.3", "levels": [ { "identifier": "Sala", "pxWid": 96, "pxHei": 48, "layerInstances": [
    { "__identifier": "Coisas", "__type": "Entities", "__cWid": 6, "__cHei": 3, "__gridSize": 16, "intGridCsv": [],
      "entityInstances": [
        { "__identifier": "faisca", "__grid": [0, 1], "px": [0, 16], "fieldInstances": [] },
        { "__identifier": "porta", "__grid": [5, 1], "px": [80, 16],
          "fieldInstances": [ { "__identifier": "baterias", "__type": "Int", "__value": 3 } ] } ] },
    { "__identifier": "Solidos", "__type": "IntGrid", "__cWid": 6, "__cHei": 3, "__gridSize": 16,
      "intGridCsv": [ 0,0,0,0,0,0, 0,0,2,2,0,0, 1,1,1,1,1,1 ], "entityInstances": [] } ] } ] }
```

Aqui a grade diz **o que a casa é** (1 chão, 2 móvel), e o visual sai das regras. A primeira camada da lista é a que aparece **na frente**.

## Um só mapa

```cpp mapa.h
#pragma once
#include <cstdint>
#include <fstream>
#include <stdexcept>
#include <string>
#include <vector>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

struct Casa { int conjunto = 0, ladrilho = 0; bool virada = false; };         // conjunto 0: vazia
struct Coisa { std::string tipo; int x, y; json campos = json::object(); };   // x e y em casas
struct Mapa { int largura = 0, altura = 0; std::vector<Casa> casas; std::vector<Coisa> coisas; };

inline json abrir(const std::string& nome) {
  std::ifstream e(nome);
  if (!e) throw std::runtime_error("não achei " + nome);
  return json::parse(e);
}

inline Mapa lerTiled(const std::string& nome) {
  json j = abrir(nome);
  if (j.value("infinite", false)) throw std::runtime_error(nome + ": desligue \"Infinite\" nas propriedades do mapa");
  Mapa m{j.at("width"), j.at("height"), {}, {}};
  int passo = j.at("tilewidth");
  for (const json& c : j.at("layers")) {
    if (c.at("type") == "tilelayer") {
      if (!c.at("data").is_array()) throw std::runtime_error(nome + ": grave as camadas em CSV");
      for (std::uint32_t n : c.at("data")) {
        Casa casa{.virada = (n & 0x80000000u) != 0};
        n &= 0x0FFFFFFFu;                                    // apaga os quatro avisos
        int i = 0;
        for (const json& t : j.at("tilesets"))
          if (++i; n >= t.at("firstgid").get<std::uint32_t>()) { casa.conjunto = i; casa.ladrilho = int(n - t.at("firstgid").get<std::uint32_t>()); }
        m.casas.push_back(casa);
      }
    } else if (c.at("type") == "objectgroup") {
      for (const json& o : c.at("objects")) {
        Coisa nova{o.at("type"), int(o.at("x").get<double>()) / passo, int(o.at("y").get<double>()) / passo};
        for (const json& p : o.value("properties", json::array())) nova.campos[p.at("name")] = p.at("value");
        m.coisas.push_back(nova);
      }
    }
  }
  return m;
}

inline Mapa lerLDtk(const std::string& nome, const std::string& fase) {
  for (const json& n : abrir(nome).at("levels")) {
    if (n.at("identifier") != fase) continue;
    if (n.at("layerInstances").is_null()) throw std::runtime_error(nome + ": as fases foram gravadas em arquivos separados");
    Mapa m;
    for (const json& c : n.at("layerInstances")) {
      if (c.at("__type") == "IntGrid") {
        m.largura = c.at("__cWid"); m.altura = c.at("__cHei");
        for (int v : c.at("intGridCsv")) m.casas.push_back({v, 0, false});
      }
      for (const json& e : c.at("entityInstances")) {
        Coisa nova{e.at("__identifier"), e.at("__grid")[0], e.at("__grid")[1]};
        for (const json& f : e.at("fieldInstances")) nova.campos[f.at("__identifier")] = f.at("__value");
        m.coisas.push_back(nova);
      }
    }
    return m;
  }
  throw std::runtime_error(nome + ": não há fase " + fase);
}
```

```cpp ver.cpp
#include <print>
#include "mapa.h"

void mostrar(const char* de, const Mapa& m) {
  std::println("{}: {} por {}", de, m.largura, m.altura);
  for (int y = 0; y < m.altura; ++y) {
    std::string linha;
    for (int x = 0; x < m.largura; ++x) {
      const Casa& c = m.casas[std::size_t(y * m.largura + x)];
      char letra = c.conjunto == 0 ? '.' : c.conjunto == 1 ? '#' : c.virada ? 'M' : 'm';
      for (const Coisa& o : m.coisas) if (o.x == x && o.y == y) letra = o.tipo[0];
      linha += letra;
    }
    std::println("  {}", linha);
  }
  for (const Coisa& o : m.coisas) std::println("  {} em ({}, {}) {}", o.tipo, o.x, o.y, o.campos.dump());
}
int main() {
  mostrar("Tiled", lerTiled("sala.tmj"));
  mostrar("LDtk", lerLDtk("casa.ldtk", "Sala"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra ver.cpp -o ver && ./ver
```

```text saída
Tiled: 6 por 3
  ......
  f.mM.p
  ######
  faisca em (0, 1) {}
  porta em (5, 1) {"baterias":3}
LDtk: 6 por 3
  ......
  f.mm.p
  ######
  faisca em (0, 1) {}
  porta em (5, 1) {"baterias":3}
```

Os dois arquivos viraram a mesma sala, e o jogo não sabe de onde ela veio. O `M` maiúsculo é o móvel virado.

## O que confirmar no seu projeto

- **Tiled:** o campo `type` do objeto se chamou `class` só na versão 1.9. Se vier vazio, olhe a versão de quem salvou.
- **Tiled:** objeto feito com um ladrilho marca o canto **de baixo**, à esquerda. Os outros marcam o de cima.
- **Tiled:** os conjuntos ficam em arquivos `.tsj` à parte. Leia deles a imagem e o número de colunas.
- **LDtk:** `__tilesetRelPath` e `gridTiles`/`autoLayerTiles` trazem o desenho pronto de cada casa. Com "Save levels separately", cada fase vai para um arquivo próprio.

> [!atencao] Mapa no jogo entregue
>
> Converta o JSON para o seu formato no build e entregue só o resultado. O jogo abre mais rápido, e um nome trocado aparece na sua máquina, e não na do jogador.
