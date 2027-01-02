> [!definicao]
>
> Um **cache de assets** guarda o resultado de cada conversão com uma **chave** calculada a partir de tudo o que entrou nela. Uma **dependência** é algo de que a peça precisa: se ela muda, a peça é refeita. Se a chave continua igual, nada é refeito.

> [!analogia] O almoço de domingo
>
> O almoço tem arroz, feijão e salada. Na última hora, alguém troca o feijão. Ninguém joga o arroz fora: refaz-se o feijão e **o prato montado que leva feijão**. Mas, se acabou o sal e veio outro mais forte, tudo que levou sal precisa ser provado de novo.

```animacao
almoco-de-domingo-cpp
```

## Por que não converter tudo

Um projeto médio tem dez mil assets. A dois décimos de segundo cada um, são mais de meia hora. Se cada mudança custar meia hora, ninguém experimenta nada.

A tentação é comparar **datas**: "o original é mais novo que o convertido?". É o que o `make` faz. Só que trocar de ramo no Git muda as datas sem mudar o conteúdo, e copiar um arquivo antigo por cima faz o contrário. Olhar o **conteúdo** acerta nos dois casos.

## O que entra na chave

| Entra | Se esquecer |
| --- | --- |
| Conteúdo do original | Nada se atualiza |
| Opções (qualidade, tamanho máximo) | Muda a opção e a imagem fica igual |
| Versão do conversor | Conserta o conversor, e os arquivos velhos ficam com o defeito |
| Plataforma | Textura de celular vai para o computador |
| Chaves das dependências | A fase continua com o material antigo |

A última linha é a mais elegante. Como a chave da fase inclui a chave do material, e a dele inclui a da textura, uma mudança lá embaixo **sobe sozinha**.

## Um conversor com memória

A "conversão" aqui só junta os textos, para podermos olhar o caminho:

```cpp montar.cpp
#include <cstdint>
#include <filesystem>
#include <format>
#include <fstream>
#include <map>
#include <print>
#include <stdexcept>
#include <string>
#include <vector>
namespace fs = std::filesystem;

struct Receita { std::string original, opcoes; std::vector<std::string> usa; };

std::string lerTudo(const fs::path& p) {
  std::ifstream e(p, std::ios::binary);
  if (!e) throw std::runtime_error(p.string() + " não existe");
  return {std::istreambuf_iterator<char>(e), {}};
}
std::uint64_t misturar(std::uint64_t h, const std::string& s) {        // FNV-1a de 64 bits
  for (char c : s) h = (h ^ std::uint8_t(c)) * 1099511628211u;
  return (h ^ 0xff) * 1099511628211u;                                  // separa um texto do outro
}

class Montador {
  static constexpr const char* versao = "conversor 3";
  const std::map<std::string, Receita>& receitas;
  std::map<std::string, std::uint64_t> feitas;
  std::vector<std::string> caminho;
public:
  int refeitas = 0;
  explicit Montador(const std::map<std::string, Receita>& r) : receitas(r) {}

  std::uint64_t montar(const std::string& nome) {
    if (auto it = feitas.find(nome); it != feitas.end()) return it->second;
    for (const auto& n : caminho) if (n == nome) throw std::runtime_error(nome + " depende de si mesmo");
    caminho.push_back(nome);

    const Receita& r = receitas.at(nome);
    std::string dados = lerTudo("original/" + r.original);
    std::uint64_t chave = misturar(misturar(misturar(14695981039346656037u, versao), r.opcoes), dados);
    for (const auto& d : r.usa) chave = misturar(chave, std::format("{:x}", montar(d)));   // primeiro as dependências

    fs::path pronto = std::format("cache/{:016x}", chave);
    bool tinha = fs::exists(pronto);
    if (!tinha) { std::ofstream(pronto) << "[" << r.opcoes << "] " << dados; ++refeitas; }
    std::println("  {} {}", tinha ? "pronto " : "REFEITO", nome);
    caminho.pop_back();
    return feitas[nome] = chave;
  }
};

int main() {
  const std::map<std::string, Receita> receitas{
      {"madeira.tex", {"madeira.png", "BC7", {}}},
      {"metal.tex", {"metal.png", "BC7", {}}},
      {"mesa.mat", {"mesa.json", "", {"madeira.tex"}}},
      {"cozinha.fase", {"cozinha.json", "", {"mesa.mat", "metal.tex"}}},
  };
  fs::create_directories("cache");
  Montador m(receitas);
  try { m.montar("cozinha.fase"); } catch (const std::exception& e) { std::println("ERRO: {}", e.what()); return 1; }
  std::println("{} de {} refeitas", m.refeitas, receitas.size());
}
```

Primeira vez, segunda vez, e depois de o artista mudar a madeira:

```bash
g++ -std=c++23 -Wall -Wextra montar.cpp -o montar
./montar
echo "--- sem mudar nada"; ./montar
echo "tabuas escuras" > original/madeira.png
echo "--- madeira nova"; ./montar
echo "tabuas claras" > original/madeira.png
echo "--- voltou atrás"; ./montar
```

```text saída
  REFEITO madeira.tex
  REFEITO mesa.mat
  REFEITO metal.tex
  REFEITO cozinha.fase
4 de 4 refeitas
--- sem mudar nada
  pronto  madeira.tex
  pronto  mesa.mat
  pronto  metal.tex
  pronto  cozinha.fase
0 de 4 refeitas
--- madeira nova
  REFEITO madeira.tex
  REFEITO mesa.mat
  pronto  metal.tex
  REFEITO cozinha.fase
3 de 4 refeitas
--- voltou atrás
  pronto  madeira.tex
  pronto  mesa.mat
  pronto  metal.tex
  pronto  cozinha.fase
0 de 4 refeitas
```

Na terceira vez, o metal ficou quieto, e a mesa e a cozinha foram refeitas porque usam a madeira. Na quarta está a surpresa boa: a artista **desfez** a mudança, e nada precisou ser convertido. O resultado antigo continuava no cache, com a chave antiga.

## Repartir o trabalho

Se a chave diz tudo, tanto faz **quem** converteu. Ponha a pasta do cache em um servidor: a primeira pessoa a importar uma textura converte, e as outras baixam pronta. Na Unreal isso se chama *Derived Data Cache*. Na Unity, *Accelerator*. Para código, a mesma ideia está em [ccache](/conceitos/ccache-e-builds-rapidas).

Só funciona se o conversor for **previsível**: mesma entrada, mesmos bytes na saída. Uma data gravada no cabeçalho estraga tudo.

## O grafo serve para mais coisas

Com a lista de quem usa quem, outras perguntas ganham resposta:

- **O que entra neste pacote?** Comece pelas fases e siga as setas.
- **O que ninguém usa?** O que sobrou sem seta chegando. Costuma ser bastante.
- **Posso apagar esta textura?** Veja quem aponta para ela.
- **Por que a fase tem 900 MB?** Some o peso de cada ramo.

> [!atencao] O cache cresce para sempre
>
> Nada aqui apaga resultado antigo. Registre a data do último uso e, de tempos em tempos, remova o que passou de um mês sem ser pedido. Pode remover sem medo: o que faltar é refeito.
