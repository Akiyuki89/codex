> [!definicao]
>
> A **Steam Workshop** (oficina) é a parte da Steam onde jogadores publicam conteúdo para um jogo: mods, mapas, itens. Ela cuida de hospedar, listar e atualizar. Do seu lado ficam **enviar**, **carregar com segurança** e **dizer as regras**.

> [!analogia] A feira de artesanato da praça
>
> A prefeitura cede a praça, as barracas e a divulgação. Cada artesão expõe o que **ele mesmo fez**. Há um regulamento na entrada: nada de réplica de marca, nada perigoso, quem descumpre perde a barraca. O visitante leva para casa o que gostou. A prefeitura não fez as peças, mas é dela que vão reclamar se uma der choque.

```animacao
feira-de-artesanato-cpp
```

## Dois jeitos de participar

A documentação da Valve separa dois tipos:

| | Pronto para uso | Com curadoria |
| --- | --- | --- |
| Quem publica | Qualquer jogador | Qualquer jogador propõe |
| Quem aprova | Ninguém, antes | A equipe do jogo escolhe |
| Como chega ao jogador | Direto, ao assinar | Dentro de uma atualização do jogo |
| Combina com | Mods, mapas | Chapéus, armas, itens vendidos |

A venda de itens está ligada ao segundo tipo. Para o Faísca, com mapas da comunidade, serve o primeiro.

## O caminho do envio

Pela interface `ISteamUGC` da Steamworks, o envio tem estas etapas:

**Publicar um mod**

```fluxo
CreateItem | Pede um número para o mod novo; guarde esse número
StartItemUpdate | Abre uma edição
SetItemTitle, SetItemContent, SetItemPreview | Título, pasta dos arquivos e imagem
SubmitItemUpdate | Envia; depois daqui não dá para cancelar
```

```cpp
// Trecho: precisa da Steamworks SDK e da Steam aberta.
UGCUpdateHandle_t h = SteamUGC()->StartItemUpdate(meuAppId, idDoMod);
SteamUGC()->SetItemTitle(h, "Cozinha gelada");
SteamUGC()->SetItemContent(h, "/caminho/da/pasta/do/mod");
SteamUGC()->SetItemPreview(h, "/caminho/da/capa.png");
SteamAPICall_t envio = SteamUGC()->SubmitItemUpdate(h, "Primeira versão");
```

Este trecho segue a documentação e não foi executado aqui. A resposta chega depois, em uma função de retorno. Ela traz um aviso importante: se a pessoa ainda **não aceitou o acordo da Workshop**, o item fica escondido. Mostre a ela o caminho até a página do acordo.

Do outro lado, quem assina recebe os arquivos em segundo plano. O jogo pergunta a pasta com `GetItemInstallInfo` e carrega como qualquer mod.

## Conferir antes de enviar

Um envio com defeito vira cem comentários ruins. Um conferidor dentro do jogo evita a maior parte, e a **mesma** função roda de novo antes de carregar:

```cpp conferir.cpp
#include <filesystem>
#include <format>
#include <fstream>
#include <print>
#include <set>
#include <string>
#include <vector>
#include <nlohmann/json.hpp>
namespace fs = std::filesystem;
using json = nlohmann::json;

std::vector<std::string> conferir(const fs::path& pasta) {
  std::vector<std::string> p;
  static const std::set<std::string> aceitos{".json", ".lua", ".png", ".ogg", ".txt"};
  std::uintmax_t total = 0;

  try {
    json j = json::parse(std::ifstream(pasta / "mod.json"));
    for (const char* campo : {"id", "versao", "titulo", "licenca"})
      if (j.value(campo, "").empty()) p.push_back(std::format("mod.json: falta \"{}\"", campo));
  } catch (const json::exception&) { p.push_back("mod.json: não existe ou está ilegível"); }

  for (const auto& e : fs::recursive_directory_iterator(pasta)) {
    std::string nome = e.path().lexically_relative(pasta).generic_string();
    if (e.is_symlink()) { p.push_back(nome + ": atalho para outro lugar"); continue; }
    if (!e.is_regular_file()) continue;
    total += e.file_size();
    if (!aceitos.contains(e.path().extension().string())) p.push_back(nome + ": tipo de arquivo não aceito");
    if (e.path().extension() == ".png") {
      char m[4] = {};
      std::ifstream(e.path(), std::ios::binary).read(m, 4);
      if (std::string_view(m + 1, 3) != "PNG") p.push_back(nome + ": diz que é PNG, e não é");
    }
  }
  if (total > 50'000'000) p.push_back("passa de 50 MB");
  return p;
}

int main(int argc, char** argv) {
  if (argc < 2) { std::println("uso: conferir PASTA"); return 2; }
  auto problemas = conferir(argv[1]);
  for (const auto& x : problemas) std::println("- {}", x);
  std::println("{}: {}", argv[1], problemas.empty() ? "pronto para enviar" : "ainda não");
  return problemas.empty() ? 0 : 1;
}
```

```bash
g++ -std=c++23 -Wall -Wextra conferir.cpp -o conferir
./conferir gelada
./conferir suspeito
```

```text saída
gelada: pronto para enviar
- mod.json: falta "licenca"
- capa.png: diz que é PNG, e não é
- instalar.exe: tipo de arquivo não aceito
- dados.json: atalho para outro lugar
suspeito: ainda não
```

Conferir o arquivo pelo conteúdo, e não pela terminação, pega o disfarce mais comum. Mesmo aprovado, o script continua indo para o [cercado](/conceitos/isolar-scripts-sandbox-em-jogos).

## Os cuidados legais

Este trecho é um mapa do assunto, e não um parecer. Antes de publicar as suas regras, converse com um advogado.

| Pergunta | O que costuma ser combinado |
| --- | --- |
| De quem é o mod? | Do autor; ele dá ao jogo e à loja licença para distribuir |
| Pode usar arte do jogo? | Diga sim ou não, e se vale fora do jogo |
| Pode usar arte de **outros** jogos ou marcas? | Não. É a causa mais comum de remoção |
| Pode cobrar? | Diga claramente; muitos jogos permitem só doação |
| E se o mod copiar outro mod? | Um canal para reclamar e um prazo de resposta |
| Conteúdo ofensivo | Uma lista do que não entra, e quem decide |

O Acordo de Assinante da Steam já cobre uma parte. Quem envia conserva a sua obra, dá à Valve uma licença de distribuição e **declara que tem os direitos** sobre o que enviou. Regras próprias do jogo podem ser acrescentadas.

Isso não dispensa as **suas** regras, no contrato de uso do jogo e na página da oficina, em linguagem clara.

> [!nao] Mod com código de terceiros
>
> Um mod que traz uma biblioteca aberta precisa respeitar a licença dela, com o texto e os créditos. Por isso a ficha acima pede o campo `licenca`. Peça também os créditos de músicas e imagens.

> [!atencao] Dados de jogadores
>
> Um mod que envia nomes ou mensagens para um servidor do autor cria um problema de privacidade dentro do seu jogo. O caminho mais seguro é a API não oferecer acesso à rede.
