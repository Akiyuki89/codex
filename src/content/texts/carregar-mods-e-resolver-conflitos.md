> [!definicao]
>
> **Carregar mods** é ler as fichas, decidir a **ordem** e aplicar um por um sobre o jogo. Há **conflito** quando dois mods mudam a mesma coisa. Resolver é ter uma regra previsível sobre quem ganha, e contar o que foi decidido.

> [!analogia] As camadas de roupa
>
> No frio, você veste camiseta, blusa e casaco, **nessa ordem**. Casaco por baixo da camiseta não fecha. Quem olha de fora vê a última camada: o casaco cobre a blusa. Mas ele não cobre o cachecol nem a calça. Duas peças só brigam quando cobrem **o mesmo lugar**.

```animacao
camadas-de-roupa-cpp
```

## A ficha do mod

Cada mod é uma pasta com um arquivo `mod.json`:

```json mods/inverno/mod.json
{ "id": "inverno", "versao": "1.2.0", "depende": ["tecidos"] }
```

`depende` é obrigatório: sem o outro, este não funciona. `depois_de` é só uma preferência: se o outro estiver instalado, venha depois dele.

## A ordem

É o mesmo problema das [dependências entre tarefas](/conceitos/dependencias-entre-tarefas-em-cpp): visitar primeiro o que o mod precisa, e só então colocá-lo na fila.

```cpp ordem.h
#pragma once
#include <filesystem>
#include <format>
#include <fstream>
#include <map>
#include <string>
#include <vector>
#include <nlohmann/json.hpp>
namespace fs = std::filesystem;
using json = nlohmann::json;

struct Mod { std::string id, versao; std::vector<std::string> depende, depoisDe; fs::path pasta; };

class Ordem {
  enum class Cor { nova, visitando, pronta, recusada };
  std::map<std::string, Mod> mods;                            // em ordem alfabética: sempre o mesmo resultado
  std::map<std::string, Cor> cor;

  bool visitar(const std::string& id) {
    Cor& c = cor[id];
    if (c == Cor::pronta) return true;
    if (c == Cor::recusada) return false;
    if (c == Cor::visitando) { problemas.push_back(std::format("{}: dependência em círculo", id)); return false; }
    c = Cor::visitando;
    const Mod& m = mods.at(id);
    for (const auto& outro : m.depoisDe)
      if (mods.contains(outro) && cor[outro] != Cor::visitando) visitar(outro);   // preferência não trava
    for (const auto& outro : m.depende) {
      if (!mods.contains(outro)) { problemas.push_back(std::format("{}: falta instalar \"{}\"", id, outro)); c = Cor::recusada; return false; }
      if (!visitar(outro)) { problemas.push_back(std::format("{}: desligado junto com \"{}\"", id, outro)); c = Cor::recusada; return false; }
    }
    c = Cor::pronta;
    fila.push_back(m);
    return true;
  }
public:
  std::vector<Mod> fila;
  std::vector<std::string> problemas;

  explicit Ordem(const fs::path& pasta) {
    for (const auto& e : fs::directory_iterator(pasta)) {
      try {
        json j = json::parse(std::ifstream(e.path() / "mod.json"));
        Mod m{j.at("id"), j.at("versao"), j.value("depende", std::vector<std::string>{}),
              j.value("depois_de", std::vector<std::string>{}), e.path()};
        mods[m.id] = m;
      } catch (const json::exception&) { problemas.push_back(e.path().filename().string() + ": ficha ilegível"); }
    }
    for (const auto& [id, m] : mods) visitar(id);
  }
};
```

## Quem ganha

A base do jogo e três mods definem inimigos. Trocar o arquivo inteiro seria desastroso: o mod que só queria mudar a cor apagaria a vida posta pelo outro. Juntamos **campo por campo**, anotando quem escreveu cada um:

```cpp montar.cpp
#include <print>
#include "ordem.h"

int main() {
  Ordem o("mods");
  std::print("ordem:");
  for (const auto& m : o.fila) std::print(" {}", m.id);
  std::println("");
  for (const auto& p : o.problemas) std::println("aviso  {}", p);

  json jogo = json::parse(std::ifstream("base.json"));
  std::map<std::string, std::string> autor;                   // "aspirador.cor" -> mod
  for (const auto& m : o.fila) {
    fs::path arquivo = m.pasta / "inimigos.json";
    if (!fs::exists(arquivo)) continue;
    json muda = json::parse(std::ifstream(arquivo));
    for (const auto& [nome, campos] : muda.items())
      for (const auto& [campo, valor] : campos.items()) {
        auto [it, novo] = autor.try_emplace(nome + "." + campo, m.id);
        if (!novo) { std::println("conflito em {}: {} no lugar de {}", it->first, m.id, it->second); it->second = m.id; }
      }
    jogo.merge_patch(muda);                                   // junta campo por campo
  }
  for (const auto& [nome, campos] : jogo.items()) std::println("{:<15}{}", nome, campos.dump());
}
```

```bash
g++ -std=c++23 -Wall -Wextra montar.cpp -o montar && ./montar
```

```text saída
ordem: tecidos inverno facil
aviso  galinha: dependência em círculo
aviso  ovo: desligado junto com "galinha"
aviso  galinha: desligado junto com "ovo"
aviso  orfao: falta instalar "biblioteca-antiga"
conflito em aspirador.cor: inverno no lugar de tecidos
aspirador      {"cor":"branco","velocidade":40,"vida":50}
boneco_de_neve {"vida":50}
faisca         {"vida":9}
```

Três mods mexeram no aspirador, e só **um** campo brigou. A cor ficou com o inverno, que vem depois dos tecidos. A velocidade e a vida, cada uma de um autor, convivem bem.

O ovo e a galinha dependem um do outro. Nenhum dos dois entrou, e o aviso diz por quê.

## Regras que o jogador entende

- **O último ganha.** Uma frase. Qualquer regra mais esperta vira mistério.
- **A lista na tela manda.** Deixe a pessoa arrastar os mods, desde que as dependências sejam respeitadas.
- **Sempre o mesmo resultado.** Sem ordem definida, o desempate precisa ser fixo (aqui, a alfabética). Um conflito que aparece dia sim, dia não é impossível de investigar.
- **Conflito não é erro.** Muitas vezes é o que a pessoa quer. Mostre e siga.

## Imagens e sons

Arquivo inteiro não se junta. Vale a ideia das camadas: monte uma pilha de pastas e procure **de cima para baixo**. A primeira que tiver `faisca.png` responde. É o mesmo mecanismo do pacote de atualização em [Empacotar assets](/conceitos/empacotar-assets-em-jogos).

Com a tabela `autor`, o jogo responde à pergunta que mais chega ao suporte: "**de qual mod** veio isto?".

> [!nao] Modo seguro
>
> Depois de uma queda, ofereça abrir **sem mods**. E um botão que liga metade deles: se o defeito sumir, está na outra metade. Em seis tentativas acha-se o culpado entre sessenta.

> [!atencao] Trocar a ordem no meio da partida
>
> Mudar a lista de mods com um save em andamento pode deixar o jogador com itens que não existem mais. Grave no save a lista usada e avise quando ela mudar.
