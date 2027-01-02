> [!definicao]
>
> **Empacotar** é juntar os milhares de arquivos do jogo em **poucos arquivos grandes**, com um **índice** que diz onde cada um começa e quanto mede. O jogo abre o pacote uma vez, lê o índice e vai direto ao trecho que quer.

> [!analogia] O baú de fantasias
>
> Dona Cida guarda as fantasias da festa em um baú. Se cada peça ficasse em uma caixinha no sótão, buscar vinte seria subir vinte vezes. No baú, ela sobe uma. Na **tampa**, colou uma lista: "asas, lado esquerdo, no fundo". Sem a lista, teria de revirar tudo.

```animacao
bau-de-fantasias-cpp
```

## O custo de abrir

Para abrir um arquivo, o sistema percorre a pasta, confere permissão, às vezes passa pelo antivírus. Isso se repete para **cada** arquivo, mesmo um ícone de 1 KB. Ler mais 1 KB de um arquivo já aberto quase não custa.

## O formato do pacote

```arvore
jogo.pak
├── cabeçalho (marca, quantas peças, onde começa o índice)
├── peças (uma atrás da outra, cada uma comprimida)
└── índice (nome, começo, tamanho guardado, tamanho real)
```

O índice fica **no fim** porque, ao escrever, só no fim se sabe onde cada peça caiu.

Para comprimir usamos a **LZ4**, aberta e com um `.c` e um `.h` para copiar ao projeto. Ela não aperta tanto quanto outras, e em troca abre muito depressa.

```cpp pacote.h
#pragma once
#include <cstdint>
#include <filesystem>
#include <fstream>
#include <map>
#include <optional>
#include <string>
#include <vector>
#include "lz4.h"
namespace fs = std::filesystem;

struct Peca { std::uint64_t comeco = 0; std::uint32_t guardado = 0, real = 0; };
struct Cabecalho { char marca[4] = {'F', 'P', 'A', 'K'}; std::uint32_t quantas = 0; std::uint64_t indice = 0; };

inline std::string lerTudo(const fs::path& p) {
  std::ifstream e(p, std::ios::binary);
  return {std::istreambuf_iterator<char>(e), {}};
}
template <class T> void por(std::ostream& s, const T& v) { s.write(reinterpret_cast<const char*>(&v), sizeof v); }
template <class T> T tirar(std::istream& e) { T v{}; e.read(reinterpret_cast<char*>(&v), sizeof v); return v; }

inline void empacotar(const fs::path& pasta, const fs::path& destino) {
  std::map<std::string, fs::path> nomes;                       // em ordem: a saída é sempre igual
  for (const auto& e : fs::recursive_directory_iterator(pasta))
    if (e.is_regular_file()) nomes[fs::relative(e.path(), pasta).generic_string()] = e.path();

  std::ofstream s(destino, std::ios::binary);
  Cabecalho c;
  c.quantas = std::uint32_t(nomes.size());
  por(s, c);                                                   // ainda sem o lugar do índice
  std::map<std::string, Peca> indice;
  for (const auto& [nome, caminho] : nomes) {
    std::string dados = lerTudo(caminho);
    std::string caixa(std::size_t(LZ4_compressBound(int(dados.size()))), '\0');
    int n = LZ4_compress_default(dados.data(), caixa.data(), int(dados.size()), int(caixa.size()));
    bool valeu = n > 0 && std::size_t(n) < dados.size();       // imagem já comprimida não encolhe
    const std::string& fica = valeu ? caixa : dados;
    std::uint32_t tamanho = valeu ? std::uint32_t(n) : std::uint32_t(dados.size());
    indice[nome] = {std::uint64_t(s.tellp()), tamanho, std::uint32_t(dados.size())};
    s.write(fica.data(), tamanho);
  }
  c.indice = std::uint64_t(s.tellp());
  for (const auto& [nome, p] : indice) {
    por(s, std::uint32_t(nome.size()));
    s.write(nome.data(), std::streamsize(nome.size()));
    por(s, p);
  }
  s.seekp(0);
  por(s, c);                                                   // agora completo
}

class Pacote {
  std::ifstream arq;
  std::map<std::string, Peca, std::less<>> indice;
public:
  explicit Pacote(const fs::path& p) : arq(p, std::ios::binary) {
    auto c = tirar<Cabecalho>(arq);
    if (!arq || std::string(c.marca, 4) != "FPAK") throw std::runtime_error("não é um pacote");
    arq.seekg(std::streamoff(c.indice));
    for (std::uint32_t i = 0; i < c.quantas && arq; ++i) {
      std::string nome(tirar<std::uint32_t>(arq) & 0xffff, '\0');
      arq.read(nome.data(), std::streamsize(nome.size()));
      indice[nome] = tirar<Peca>(arq);
    }
    if (!arq) throw std::runtime_error("índice cortado");
  }
  std::size_t quantas() const { return indice.size(); }
  std::optional<std::string> ler(std::string_view nome) {
    auto it = indice.find(nome);
    if (it == indice.end()) return std::nullopt;
    const Peca& p = it->second;
    std::string caixa(p.guardado, '\0');
    arq.seekg(std::streamoff(p.comeco));
    arq.read(caixa.data(), p.guardado);
    if (p.guardado == p.real) return caixa;
    std::string dados(p.real, '\0');
    if (LZ4_decompress_safe(caixa.data(), dados.data(), int(p.guardado), int(p.real)) != int(p.real)) return std::nullopt;
    return dados;
  }
};
```

`LZ4_decompress_safe` recebe o tamanho da caixa de destino e nunca escreve fora dela. Com arquivos de fora, use sempre essa versão.

## Medir com três mil peças

```cpp medir.cpp
#include <chrono>
#include <format>
#include <print>
#include "pacote.h"

int main() {
  fs::create_directories("assets/fases");
  for (int i = 0; i < 3000; ++i) {
    std::ofstream s(std::format("assets/fases/{:04}.txt", i));
    for (int k = 0; k < 40; ++k) s << "aspirador " << (i * 37 + k * 11) % 640 << ' ' << k * 8 << '\n';
  }
  empacotar("assets", "jogo.pak");

  auto ms = [](auto f) {
    auto t = std::chrono::steady_clock::now();
    f();
    return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count();
  };
  std::size_t soltos = 0, juntos = 0;
  double a = ms([&] { for (const auto& e : fs::recursive_directory_iterator("assets")) if (e.is_regular_file()) soltos += lerTudo(e.path()).size(); });
  double b = ms([&] { Pacote p("jogo.pak"); for (int i = 0; i < 3000; ++i) juntos += p.ler(std::format("fases/{:04}.txt", i))->size(); });

  std::println("soltos:  {} KB em {:.1f} ms", soltos / 1024, a);
  std::println("pacote:  {} KB em {:.1f} ms, ocupando {} KB", juntos / 1024, b, fs::file_size("jogo.pak") / 1024);

  Pacote p("jogo.pak");
  auto fase = p.ler("fases/0042.txt");
  std::println("{} peças; a 42 começa com \"{}\"", p.quantas(), fase->substr(0, fase->find('\n')));
  std::println("nome errado: {}", p.ler("fases/9999.txt") ? "achou" : "não existe");
}
```

```bash
g++ -std=c++23 -O2 medir.cpp lz4.c -o medir && ./medir
```

```text saída
soltos:  2045 KB em 9.2 ms
pacote:  2045 KB em 3.0 ms, ocupando 1070 KB
3000 peças; a 42 começa com "aspirador 274 0"
nome errado: não existe
```

O pacote ainda teve de descomprimir cada peça e mesmo assim ganhou. Neste teste os arquivos já estavam na memória do sistema. Em um disco rígido, com a leitura pulando de um lado para outro, a diferença cresce muito.

## Decisões de quem monta pacotes

| Pergunta | Resposta comum |
| --- | --- |
| Um pacote só? | Um por fase ou por tema, mais um com o que todos usam |
| Comprimir tudo junto? | Não: peça por peça, ou em blocos de tamanho fixo |
| E imagens e áudio? | Já vêm comprimidos; o LZ4 ainda ajuda um pouco nas texturas de bloco |
| Em que ordem gravar? | Na ordem em que a fase pede, para ler em linha reta |
| E a atualização do jogo? | Um pacote pequeno por cima, que ganha do antigo |

A última ideia também serve aos [mods](/conceitos/carregar-mods-e-resolver-conflitos): quem é carregado depois ganha. Lojas como a Steam comparam pedaços do arquivo para baixar só o que mudou. Se cada montagem embaralhar a ordem das peças, o download cresce sem necessidade. Daí a ordem fixa no `empacotar`.

> [!nao] Precisa mesmo?
>
> Um jogo com duzentos arquivos vive bem sem pacote, e um `.zip` comum resolve quando a pasta incomoda. O formato próprio aparece com milhares de peças.

> [!atencao] Pacote não é cofre
>
> Juntar os arquivos não os esconde. Qualquer pessoa curiosa escreve um leitor. Não ponha no pacote uma senha, uma chave de servidor ou a arte de um anúncio ainda secreto.
