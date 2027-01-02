> [!definicao]
>
> **Serializar** é transformar um objeto do programa em uma **fila de bytes** que pode ir para um arquivo ou para a rede. **Desserializar** é ler essa fila e montar um objeto igual. As duas pontas seguem a mesma ordem, combinada antes.

> [!analogia] A receita do tricô
>
> Dona Cida quer que a irmã, em outra cidade, tenha o mesmo cachecol. O cachecol não passa no telefone. Ela então dita a **receita**, um ponto depois do outro: "vinte de largura, dez fileiras de azul, duas de branco". Do outro lado, a irmã tricota na mesma ordem. Chega um cachecol igual, feito com outra lã.

```animacao
receita-do-trico-cpp
```

## Onde isso aparece

| Situação | De onde | Para onde |
| --- | --- | --- |
| Salvar a partida | Memória | Arquivo no disco |
| Jogar em rede | Memória do servidor | Memória do jogador |
| Editor de fases | Cena aberta | Arquivo da fase |
| Preparar imagens e modelos | Arquivo do artista | Arquivo pronto para o jogo |

Este módulo cuida de arquivos. A versão para a rede está em [Mensagens, pacotes e serialização](/conceitos/mensagens-pacotes-e-serializacao-de-rede).

## O atalho que não funciona

A primeira ideia é copiar a memória do objeto para o arquivo. Veja o que há dentro de um `std::string` comprido:

```cpp atalho.cpp
#include <print>
#include <string>

struct Partida {
  int vida = 3;
  std::string nome;
};

int main() {
  Partida p{3, "Faisca, o robo que junta baterias"};
  std::println("o nome tem {} letras", p.nome.size());
  std::println("a struct inteira tem {} bytes", sizeof(Partida));

  const char* inicio = reinterpret_cast<const char*>(&p);
  const char* letras = p.nome.data();
  bool dentro = letras >= inicio && letras < inicio + sizeof p;
  std::println("as letras moram dentro da struct? {}", dentro ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -Wall -Wextra atalho.cpp -o atalho && ./atalho
```

```text saída
o nome tem 33 letras
a struct inteira tem 40 bytes
as letras moram dentro da struct? não
```

A `struct` guarda só o **endereço** das letras. Gravar o endereço é anotar o número do armário e jogar fora o que havia dentro. Amanhã, com o programa aberto de novo, aquele endereço não quer dizer nada.

O mesmo vale para `std::vector`, `std::map` e qualquer ponteiro. Mesmo em uma `struct` só de números há buracos de [alinhamento](/conceitos/alinhamento-e-padding-em-cpp), que mudam de um compilador para outro.

## O jeito certo: campo por campo

Duas classes pequenas resolvem. Uma escreve, a outra lê **na mesma ordem**:

```cpp bytes.h
#pragma once
#include <cstdint>
#include <cstring>
#include <stdexcept>
#include <string>
#include <vector>

class Escritor {
public:
  std::vector<std::uint8_t> bytes;
  void u32(std::uint32_t n) {                        // sempre 4 bytes, do menor para o maior
    for (int i = 0; i < 4; ++i) bytes.push_back(std::uint8_t(n >> (8 * i)));
  }
  void real(float f) { std::uint32_t n; std::memcpy(&n, &f, 4); u32(n); }
  void texto(const std::string& s) {                 // primeiro o tamanho, depois as letras
    u32(std::uint32_t(s.size()));
    bytes.insert(bytes.end(), s.begin(), s.end());
  }
};

class Leitor {
  const std::vector<std::uint8_t>& b;
  std::size_t pos = 0;
  void exigir(std::size_t n) { if (b.size() - pos < n) throw std::runtime_error("faltam bytes"); }
public:
  explicit Leitor(const std::vector<std::uint8_t>& bytes) : b(bytes) {}
  std::uint32_t u32() {
    exigir(4);
    std::uint32_t n = 0;
    for (int i = 0; i < 4; ++i) n |= std::uint32_t(b[pos++]) << (8 * i);
    return n;
  }
  float real() { std::uint32_t n = u32(); float f; std::memcpy(&f, &n, 4); return f; }
  std::string texto() {
    std::uint32_t n = u32();
    exigir(n);                                       // antes de confiar no tamanho
    std::string s(b.begin() + long(pos), b.begin() + long(pos + n));
    pos += n;
    return s;
  }
};
```

O tamanho vem **antes** das letras. Sem ele, quem lê não saberia onde o nome termina. Repare também no `exigir`: toda leitura pergunta se ainda há bytes suficientes.

```cpp partida.cpp
#include <print>
#include "bytes.h"

struct Partida {
  std::string nome;
  std::uint32_t vida = 0;
  float x = 0, y = 0;
  std::vector<std::string> mochila;
  bool operator==(const Partida&) const = default;
};

std::vector<std::uint8_t> salvar(const Partida& p) {
  Escritor e;
  e.texto(p.nome);
  e.u32(p.vida);
  e.real(p.x);
  e.real(p.y);
  e.u32(std::uint32_t(p.mochila.size()));            // quantos itens vêm a seguir
  for (const auto& item : p.mochila) e.texto(item);
  return e.bytes;
}

Partida abrir(const std::vector<std::uint8_t>& bytes) {
  Leitor l(bytes);
  Partida p;
  p.nome = l.texto();
  p.vida = l.u32();
  p.x = l.real();
  p.y = l.real();
  for (std::uint32_t n = l.u32(); n > 0; --n) p.mochila.push_back(l.texto());
  return p;
}

int main() {
  Partida antes{"Nina", 3, 12.5f, 4, {"chave", "mola"}};
  auto bytes = salvar(antes);
  std::println("{} bytes:", bytes.size());
  for (std::size_t i = 0; i < bytes.size(); ++i)
    std::print("{:02x}{}", bytes[i], i % 12 == 11 || i + 1 == bytes.size() ? "\n" : " ");

  Partida depois = abrir(bytes);
  std::println("voltou igual? {}", antes == depois);

  bytes.resize(20);                                  // arquivo cortado no meio
  try { abrir(bytes); } catch (const std::exception& e) { std::println("cortado: {}", e.what()); }
}
```

```bash
g++ -std=c++23 -Wall -Wextra partida.cpp -o partida && ./partida
```

```text saída
41 bytes:
04 00 00 00 4e 69 6e 61 03 00 00 00
00 00 48 41 00 00 80 40 02 00 00 00
05 00 00 00 63 68 61 76 65 04 00 00
00 6d 6f 6c 61
voltou igual? true
cortado: faltam bytes
```

Leia a primeira linha: `04 00 00 00` é o tamanho 4, e `4e 69 6e 61` são as letras de Nina. Em seguida vem a vida, `03 00 00 00`. Tudo está na ordem em que `salvar` escreveu.

O teste que vale ouro é o "voltou igual?". Com o `operator==` pronto, ele custa uma linha e pega quase todo esquecimento.

## O que salvar e o que recalcular

Nem tudo na memória merece ir para o arquivo:

| Vai | Fica de fora | Por quê |
| --- | --- | --- |
| Vida, posição, mochila | Textura do Faísca | O nome da imagem já diz qual carregar |
| Semente do mapa | O mapa inteiro | Ele nasce igual da mesma [semente](/conceitos/sementes-e-resultados-repetiveis) |
| Missões abertas | Lista de inimigos perto | Recalcula no primeiro quadro |
| "O aspirador persegue a entidade 7" | O ponteiro para o Faísca | Endereço não vale amanhã |

No lugar do ponteiro vai um **identificador**, assunto de [Identificadores: handles, GUID e hash](/conceitos/identificadores-handles-guid-e-hash-de-nome).

> [!atencao] Ordem trocada
>
> Se `salvar` escreve a vida e depois o x, e `abrir` lê ao contrário, nada reclama: os bytes existem, só que com outro sentido. Mantenha as duas funções uma embaixo da outra no mesmo arquivo, e mude sempre as duas juntas.
