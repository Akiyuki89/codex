> [!definicao]
>
> Um save fica **corrompido** quando só uma parte dele chega ao disco. **Salvar sem corromper** é organizar a gravação para que, a qualquer instante, exista no disco pelo menos **um save inteiro**, o novo ou o anterior.

> [!analogia] O celular novo
>
> Você comprou um celular. Ninguém sensato apaga o velho, joga fora e **depois** começa a copiar os contatos. Você copia, confere se as fotos abriram, usa uns dias. Só então aposenta o antigo, que ainda fica na gaveta por segurança.

```animacao
celular-novo-cpp
```

## O instante perigoso

`std::ofstream arquivo("partida.sav")` faz duas coisas: abre e **esvazia**. A partir dali, até o fim da gravação, não existe save nenhum. Este programa salva do jeito direto e "morre" no meio, como em uma queda de luz ou um fechamento forçado:

```cpp direto.cpp
#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <print>

int main(int argc, char**) {
  std::ofstream arquivo("partida.sav");
  for (int i = 0; i < 100'000; ++i) {
    std::print(arquivo, "item {}\n", i);
    if (argc > 1 && i == 60'000) std::_Exit(1);      // o computador desligou
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra direto.cpp -o direto
./direto && wc -l < partida.sav
./direto cai || wc -l < partida.sav
```

```text saída
100000
59870
```

O primeiro número é o save bom, com cem mil linhas. O segundo é o que sobrou. O antigo foi embora, e o novo não chegou.

## Gravar ao lado e trocar no fim

O placar de recordes já usou a ideia do [rascunho com troca de nome](/conceitos/pratica-placar-de-recordes-em-arquivo-em-cpp). Para um save, acrescentamos duas proteções: **guardar o anterior** e **empurrar os bytes até o disco**.

```cpp seguro.h
#pragma once
#include <filesystem>
#include <fstream>
#include <iterator>
#include <optional>
#include <string>
#include <fcntl.h>
#include <unistd.h>
namespace fs = std::filesystem;

// Linux e macOS. No Windows a chamada é FlushFileBuffers.
inline bool empurrar_para_o_disco(const fs::path& p) {
  int f = ::open(p.c_str(), O_RDONLY);
  if (f < 0) return false;
  bool ok = ::fsync(f) == 0;
  ::close(f);
  return ok;
}

inline bool salvar(const fs::path& destino, const std::string& dados, bool cair = false) {
  fs::path novo = destino, velho = destino;
  novo += ".tmp";
  velho += ".bak";

  std::ofstream saida(novo, std::ios::binary);                    // 1. escreve ao lado
  saida.write(dados.data(), std::streamsize(cair ? dados.size() / 2 : dados.size()));
  if (cair) { saida.flush(); std::_Exit(1); }
  saida.close();
  if (!saida || !empurrar_para_o_disco(novo)) return false;       // 2. confere

  std::error_code erro;
  if (fs::exists(destino)) fs::rename(destino, velho, erro);      // 3. guarda o anterior
  if (erro) return false;
  fs::rename(novo, destino, erro);                                // 4. o novo assume
  return !erro;
}

inline std::optional<std::string> ler(const fs::path& p) {
  std::ifstream e(p, std::ios::binary);
  if (!e) return std::nullopt;
  std::string s{std::istreambuf_iterator<char>(e), {}};
  if (!s.ends_with("FIM\n")) return std::nullopt;                 // marca de arquivo inteiro
  return s;
}

inline std::optional<std::string> abrir(const fs::path& destino) {
  if (auto s = ler(destino)) return s;
  fs::path velho = destino;
  velho += ".bak";
  return ler(velho);                                              // plano B
}
```

Siga os quatro passos e imagine a queda em cada um. No 1, o save antigo está intacto. Entre o 3 e o 4 não há `partida.sav`, mas existe o `.bak`, e `abrir` sabe procurá-lo. Não sobra instante sem um save inteiro.

```cpp teste.cpp
#include <print>
#include "seguro.h"

int main(int argc, char** argv) {
  std::string acao = argc > 1 ? argv[1] : "ver";
  if (acao == "salvar") salvar("faisca.sav", std::string("baterias ") + argv[2] + "\nFIM\n");
  if (acao == "cair") salvar("faisca.sav", "baterias 99\nFIM\n", true);
  auto s = abrir("faisca.sav");
  std::println("{}", s ? s->substr(0, s->find('\n')) : "nenhum save inteiro");
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste
./teste salvar 10
./teste salvar 20
./teste cair || echo "caiu no meio"
./teste ver
echo "lixo" > faisca.sav
./teste ver
```

```text saída
baterias 10
baterias 20
caiu no meio
baterias 20
baterias 10
```

A queda no meio não mudou nada: ainda são 20 baterias. Quando o arquivo principal virou lixo, o jogo voltou ao anterior, de 10. Perder alguns minutos é chato. Perder quarenta horas faz a pessoa desinstalar.

A marca `FIM` só diz que o arquivo está inteiro. A conferência de verdade, que pega um byte trocado no meio, está em [Detectar save alterado](/conceitos/detectar-save-alterado-em-jogos).

## Para que o fsync

Quando o seu programa fecha o arquivo, os bytes podem estar só na memória do sistema, esperando a vez. Se o **jogo** cair, eles chegam ao disco assim mesmo. Se a **luz** cair, não. `fsync` pede ao sistema que grave agora e espera. Pode levar vários milissegundos, e por isso não cabe no meio de um quadro. No Linux, quem quer a garantia completa chama `fsync` também na **pasta**, porque a troca de nome mora nela.

## O autosave que não trava

**Autosave em dois tempos**

```fluxo
No quadro | Copia os dados da partida para um objeto à parte
Em outra thread | Transforma em bytes e grava com os quatro passos
De volta ao quadro | Mostra "salvo" e libera o próximo
```

A cópia é rápida, porque só mexe em memória. Sem ela, a outra thread leria a vida do Faísca enquanto o jogo a altera, a [condição de corrida](/conceitos/condicao-de-corrida-e-deadlock-em-cpp) de sempre.

Cuide também de **quando** salvar. Um autosave no meio da queda no abismo prende a pessoa em uma morte sem fim. Salve em lugar firme, e mantenha dois ou três autosaves em rodízio.

> [!atencao] Disco cheio
>
> Com o disco cheio, a gravação do `.tmp` falha, e `saida.close()` seguido do teste revela isso. Avise na tela e **mantenha o save antigo**. Nunca diga "salvo" antes de conferir.
