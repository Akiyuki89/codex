> [!definicao]
>
> A **versão do save** é um número gravado no começo do arquivo que diz **com qual formato** ele foi escrito. **Migrar** é converter um arquivo antigo para o formato atual, um passo de cada vez, antes de entregá-lo ao jogo.

> [!analogia] A ficha do dentista
>
> O consultório tem fichas de vinte anos. As primeiras não tinham campo de alergia. Depois o endereço ganhou CEP. Quando um paciente antigo volta, a secretária pega a ficha, olha o **ano do modelo** no rodapé e passa a limpo no modelo de hoje. No campo que não existia, escreve "não informado". O paciente nunca perde o lugar.

```animacao
ficha-do-dentista-cpp
```

## O dia em que o save quebra

O Faísca foi lançado. Milhares de pessoas têm um save assim:

```json v1.json
{ "versao": 1, "nome": "Nina", "vida": 2, "baterias": 14 }
```

Na atualização seguinte, as baterias ganharam cores, e a vida passou a ir de 0 a 100. Se o jogo novo ler o arquivo velho como se fosse novo, Nina aparece com 2 de vida em 100, quase morta, e sem nenhuma bateria. Para ela, a atualização **roubou** a partida.

## A escada

Cada mudança vira uma função que sabe fazer **um** degrau. A função de abrir olha a versão e sobe até o topo:

```cpp migrar.h
#pragma once
#include <array>
#include <format>
#include <stdexcept>
#include <nlohmann/json.hpp>
using json = nlohmann::json;

// 1 -> 2: a vida vai de 0 a 3 para 0 a 100
inline void de1para2(json& s) {
  s["vida"] = s.at("vida").get<int>() * 100 / 3;
}

// 2 -> 3: baterias separadas por cor; todas as antigas eram verdes
inline void de2para3(json& s) {
  int n = s.at("baterias").get<int>();
  s["baterias"] = {{"verde", n}, {"azul", 0}};
}

// 3 -> 4: nasceu a dificuldade
inline void de3para4(json& s) {
  s["dificuldade"] = "normal";
}

inline constexpr std::array degraus{de1para2, de2para3, de3para4};
inline constexpr int atual = int(degraus.size()) + 1;

inline json migrar(json s) {
  int v = s.at("versao").get<int>();
  if (v < 1) throw std::runtime_error("versão inválida");
  if (v > atual) throw std::runtime_error(std::format("save da versão {}, este jogo conhece até a {}", v, atual));
  for (; v < atual; ++v) {
    degraus[std::size_t(v - 1)](s);
    s["versao"] = v + 1;
  }
  return s;
}
```

O número `atual` sai do tamanho da lista. Quem acrescentar um degrau não tem como esquecer de aumentar a versão.

```cpp abrir.cpp
#include <fstream>
#include <print>
#include "migrar.h"

int main(int argc, char** argv) {
  for (int i = 1; i < argc; ++i) {
    std::println("{}", argv[i]);
    try {
      json antigo = json::parse(std::ifstream(argv[i]));
      std::println("  era:  {}", antigo.dump());
      std::println("  hoje: {}", migrar(antigo).dump());
    } catch (const std::exception& e) {
      std::println("  não abriu: {}", e.what());
    }
  }
}
```

Mais três arquivos para testar, um deles de um jogo mais novo que o nosso:

```json v3.json
{ "versao": 3, "nome": "Beto", "vida": 66, "baterias": { "verde": 3, "azul": 8 } }
```

```json futuro.json
{ "versao": 9, "nome": "Lia", "vida": 100, "baterias": {}, "pets": ["gato"] }
```

```json sem.json
{ "nome": "Caio", "vida": 3, "baterias": 1 }
```

```bash
g++ -std=c++23 -Wall -Wextra abrir.cpp -o abrir
./abrir v1.json v3.json futuro.json sem.json
```

```text saída
v1.json
  era:  {"baterias":14,"nome":"Nina","versao":1,"vida":2}
  hoje: {"baterias":{"azul":0,"verde":14},"dificuldade":"normal","nome":"Nina","versao":4,"vida":66}
v3.json
  era:  {"baterias":{"azul":8,"verde":3},"nome":"Beto","versao":3,"vida":66}
  hoje: {"baterias":{"azul":8,"verde":3},"dificuldade":"normal","nome":"Beto","versao":4,"vida":66}
futuro.json
  era:  {"baterias":{},"nome":"Lia","pets":["gato"],"versao":9,"vida":100}
  não abriu: save da versão 9, este jogo conhece até a 4
sem.json
  era:  {"baterias":1,"nome":"Caio","vida":3}
  não abriu: [json.exception.out_of_range.403] key 'versao' not found
```

O save da versão 1 passou por três degraus, e o da 3 por um só. O do futuro foi recusado **sem ser tocado**: a pessoa pode atualizar o jogo e continuar.

O último não tem versão. Se o seu primeiro lançamento saiu sem o número, trate a ausência como versão 1: `s.value("versao", 1)`. É a razão para pôr a versão no arquivo desde o primeiro dia.

## Por que degrau por degrau

Parece mais rápido escrever "da 1 direto para a 4". Só que, na versão 10, seriam nove conversões diretas para manter, e cada mudança mexeria em todas. Com a escada, a função da 1 para a 2 é escrita uma vez e **nunca mais muda**. Ela descreve um fato do passado.

Por isso ela não deve usar as classes do jogo de hoje. Trabalhe com os dados soltos, como o `json` acima. A `struct Partida` vai mudar, e a migração antiga não pode mudar junto.

| Mudança | Precisa de versão nova? |
| --- | --- |
| Campo novo com um padrão que serve | Em JSON, `value` resolve; em binário, sim |
| Campo mudou de nome ou de escala | Sim |
| Campo saiu | Sim em binário; em JSON, ignore o que sobrar |
| Um item do jogo deixou de existir | Sim: decida o que a pessoa recebe no lugar |

O último caso é o mais esquecido. O formato está certo, mas a mochila cita a "mola velha", retirada do jogo. Troque por outro item ou devolva o valor em moedas.

## Teste com o passado

Guarde, no repositório, um save real de **cada versão publicada**. Um teste automático abre todos e confere o resultado. No dia em que alguém quebrar um degrau, você descobre antes da Nina.

Ao regravar um save migrado, mantenha o original por um tempo com outro nome, como `partida.v1.bak`. Se a migração tiver um erro, ainda há como refazer.

> [!atencao] Não aproveite a versão do jogo
>
> "1.4.2" é a versão do programa, e ela sobe mesmo quando o save não muda. Use um contador próprio, inteiro, que só cresce quando o **formato** muda.
