> [!definicao]
>
> Um **prefab** (de *prefabricated*, pré-fabricado) é um objeto montado uma vez e salvo como **modelo**. Cada **instância** na fase diz "sou uma porta, na posição tal" e guarda apenas as **diferenças** em relação ao modelo. Melhorou o modelo, todas melhoram.

> [!analogia] A rede de padarias
>
> A rede tem uma receita de pão de queijo. As quarenta lojas seguem **a folha da matriz**. A loja da praia cobra mais caro: ela não copiou a receita inteira, só anotou "**preço: 7**" em um papel ao lado. Quando a matriz põe mais queijo, a da praia também muda, e o preço dela continua 7.

```animacao
rede-de-padarias-cpp
```

## Copiar não serve

Sem prefab, você faz uma porta e cola quarenta. Depois descobre que o som está errado. São quarenta consertos, e um vai ser esquecido. Com cópia completa, o arquivo da fase também incha: quarenta vezes os mesmos vinte campos.

## Modelo mais diferenças

O modelo é um arquivo. A variante parte de outro modelo, pelo campo `base`:

```json porta.json
{ "vida": 10, "trancada": false, "som": "nhec.ogg", "cor": { "r": 120, "g": 80, "b": 40 } }
```

```json porta-de-ferro.json
{ "base": "porta", "vida": 80, "som": "clang.ogg", "cor": { "r": 90 } }
```

Na fase, cada instância tem só o que muda:

```json fase.json
[
  { "prefab": "porta", "x": 10 },
  { "prefab": "porta", "x": 50, "trancada": true },
  { "prefab": "porta-de-ferro", "x": 90, "cor": { "b": 200 } }
]
```

Aplicar as diferenças por cima tem nome e padrão: **merge patch**, que a nlohmann/json já sabe fazer. Campo presente troca, campo ausente fica como estava, e objetos são juntados por dentro. O caminho contrário, **descobrir** as diferenças, é nosso:

```cpp prefab.h
#pragma once
#include <format>
#include <fstream>
#include <map>
#include <stdexcept>
#include <string>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

class Prefabs {
  std::map<std::string, json> prontos;
public:
  // Modelo completo, já com o da base por baixo.
  const json& pegar(const std::string& nome, int fundo = 0) {
    if (auto it = prontos.find(nome); it != prontos.end()) return it->second;
    if (fundo > 8) throw std::runtime_error(nome + ": bases demais, talvez em círculo");
    std::ifstream e(nome + ".json");
    if (!e) throw std::runtime_error(std::format("não existe o prefab \"{}\"", nome));
    json meu = json::parse(e), tudo = json::object();
    if (meu.contains("base")) { tudo = pegar(meu["base"], fundo + 1); meu.erase("base"); }
    tudo.merge_patch(meu);
    return prontos[nome] = tudo;
  }
  json montar(json instancia) {
    json tudo = pegar(instancia.at("prefab"));
    tudo.merge_patch(instancia);
    return tudo;
  }
  void esquecer() { prontos.clear(); }                       // um arquivo de modelo mudou
};

// O que "novo" tem de diferente de "modelo". É o que se grava na fase.
inline json diferencas(const json& modelo, const json& novo) {
  json d = json::object();
  for (const auto& [campo, valor] : novo.items()) {
    auto it = modelo.find(campo);
    if (it == modelo.end()) d[campo] = valor;
    else if (valor.is_object() && it->is_object()) { json dentro = diferencas(*it, valor); if (!dentro.empty()) d[campo] = dentro; }
    else if (*it != valor) d[campo] = valor;
  }
  return d;
}
```

```cpp fase.cpp
#include <print>
#include "prefab.h"

int main() {
  Prefabs p;
  json fase = json::parse(std::ifstream("fase.json"));
  auto ver = [&](const char* titulo) {
    std::println("{}", titulo);
    for (const json& i : fase) {
      json o = p.montar(i);
      std::println("  x={:<3} vida {:<3} {:<10} trancada {:<6} cor {}", o["x"].get<int>(), o["vida"].get<int>(),
                   o["som"].get<std::string>(), o["trancada"].get<bool>(), o["cor"].dump());
    }
  };
  ver("no começo:");

  std::ofstream("porta.json") << R"({ "vida": 25, "trancada": false, "som": "rangido.ogg", "cor": { "r": 120, "g": 80, "b": 40 } })";
  p.esquecer();
  ver("a matriz mudou a receita:");

  json editada = p.montar(fase[0]);                           // alguém mexeu no inspetor
  editada["vida"] = 99;
  editada["cor"]["g"] = 255;
  json guardar = diferencas(p.pegar("porta"), editada);
  std::println("vai para o arquivo: {}", guardar.dump());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
no começo:
  x=10  vida 10  nhec.ogg   trancada false  cor {"b":40,"g":80,"r":120}
  x=50  vida 10  nhec.ogg   trancada true   cor {"b":40,"g":80,"r":120}
  x=90  vida 80  clang.ogg  trancada false  cor {"b":200,"g":80,"r":90}
a matriz mudou a receita:
  x=10  vida 25  rangido.ogg trancada false  cor {"b":40,"g":80,"r":120}
  x=50  vida 25  rangido.ogg trancada true   cor {"b":40,"g":80,"r":120}
  x=90  vida 80  clang.ogg  trancada false  cor {"b":200,"g":80,"r":90}
vai para o arquivo: {"cor":{"g":255},"prefab":"porta","vida":99,"x":10}
```

Siga a porta de ferro. O vermelho 90 veio da variante, o azul 200 da instância e o verde 80 do modelo original. Quando a porta comum mudou, a de ferro não mudou de vida nem de som, porque tem os seus. E a porta trancada **continuou trancada**.

## O que o editor mostra

| Sinal | Quer dizer |
| --- | --- |
| Campo em negrito | Esta cópia mudou este valor |
| "Voltar ao modelo" | Apaga a diferença; volta a seguir a matriz |
| "Aplicar ao modelo" | O valor desta cópia passa a ser o de todas |
| "Desligar do modelo" | Vira um objeto comum, e não recebe mais mudanças |

"Aplicar ao modelo" alcança muita coisa de uma vez. Peça confirmação com a contagem à vista, "**isto altera 40 portas em 6 fases**".

## Casos que pedem decisão

- **Filhos.** Uma porta com maçaneta e luz é uma pequena árvore. As diferenças precisam dizer **em qual** filho, por um número fixo, e não pela posição na lista.
- **Listas.** O merge patch troca a lista inteira. Se a cópia acrescentou um item, o modelo não consegue mais mudar os outros.
- **Campo apagado no modelo.** A diferença da cópia fica sem dono. Avise ao abrir, e não a jogue fora calado.
- **Valor igual por acaso.** Se a pessoa digita 10 em um campo cujo modelo também é 10, é diferença ou não? Por conta, não é. Alguns editores guardam a intenção.

> [!nao] Parente do Type Object
>
> No [Type Object](/conceitos/type-object-tipos-criados-por-dados-em-cpp), os dados comuns ficam em um tipo dividido enquanto o jogo roda. O prefab age **antes**: monta o objeto completo ao carregar. Muitos jogos usam os dois.

> [!atencao] Variante da variante da variante
>
> Com três níveis, ninguém sabe de onde veio a vida 25. Fique em um ou dois. Se precisar de mais, talvez o certo sejam [componentes](/conceitos/entidades-e-componentes-em-jogos) menores que se combinam.
