> [!definicao]
>
> No **Type Object** ("objeto-tipo"), a **espécie** de uma coisa deixa de ser uma classe do C++ e vira um **objeto com dados**. Existe uma classe `Tipo`, e "aspirador", "turbo" e "drone" são três objetos dela, lidos de um arquivo. Cada inimigo em jogo aponta para o seu.

> [!analogia] As cartas de trunfo
>
> No baralho de trunfo, cada carta é um carro, com potência, peso e velocidade. As **regras** cabem em uma folha e falam de "a potência da carta", nunca de um carro específico. Saiu uma edição nova, com trinta carros? Joga-se no mesmo dia. Se cada carro tivesse a própria folha de regras, cada novidade viraria um livro.

```animacao
cartas-de-trunfo-cpp
```

## Trinta classes quase iguais

```cpp antes.cpp trecho
class Aspirador : public Inimigo { int vidaMaxima() const override { return 10; } /* ... */ };
class AspiradorTurbo : public Aspirador { int velocidade() const override { return 5; } };
class AspiradorTurboAzul : public AspiradorTurbo { /* só muda a cor */ };
```

Quem balanceia o jogo precisa de um programador para trocar um 10 por 12, e cada tentativa custa uma compilação.

## A espécie como dado

```text tipos.txt
aspirador vida=10 velocidade=2 dano=1 fala=vruum
turbo     pai=aspirador velocidade=5 fala=VRUUUM
drone     vida=4 velocidade=6 dano=2 fala=bzzz
chefe     pai=turbo vida=80 dano=4
```

```cpp tipos.h
#pragma once
#include <fstream>
#include <map>
#include <sstream>
#include <stdexcept>
#include <string>

struct Tipo { std::string nome, fala; int vida = 1, velocidade = 1, dano = 0; };

struct Inimigo {
  const Tipo* tipo;                       // a carta: igual para todos da espécie, e não muda
  int vida;                               // o que pertence a ele
  float x = 0;
  explicit Inimigo(const Tipo& t) : tipo(&t), vida(t.vida) {}
};

class Tipos {
 public:
  void ler(const std::string& arquivo) {
    std::ifstream f(arquivo);
    for (std::string linha; std::getline(f, linha);) {
      std::istringstream s(linha);
      Tipo t;
      if (!(s >> t.nome)) continue;
      const std::string nome = t.nome;
      for (std::string campo; s >> campo;) {
        auto igual = campo.find('=');
        if (igual == std::string::npos) throw std::runtime_error(nome + ": faltou o = em '" + campo + "'");
        std::string chave = campo.substr(0, igual), valor = campo.substr(igual + 1);
        if (chave == "pai") { t = pegar(valor); t.nome = nome; }       // começa igual ao pai
        else if (chave == "vida") t.vida = std::stoi(valor);
        else if (chave == "velocidade") t.velocidade = std::stoi(valor);
        else if (chave == "dano") t.dano = std::stoi(valor);
        else if (chave == "fala") t.fala = valor;
        else throw std::runtime_error(nome + ": não conheço '" + chave + "'");
      }
      tipos_[nome] = t;
    }
  }
  const Tipo& pegar(const std::string& nome) const {
    auto it = tipos_.find(nome);
    if (it == tipos_.end()) throw std::runtime_error("não existe o tipo '" + nome + "'");
    return it->second;
  }

 private:
  std::map<std::string, Tipo> tipos_;      // no map, o endereço de cada item não muda
};
```

```cpp jogo.cpp
#include <print>
#include <vector>
#include "tipos.h"

int main() try {
  Tipos tipos;
  tipos.ler("tipos.txt");

  std::vector<Inimigo> sala;
  for (const char* n : {"aspirador", "turbo", "turbo", "chefe"}) sala.emplace_back(tipos.pegar(n));

  sala[1].vida -= 7;                        // só este turbo apanhou
  for (auto& i : sala)
    std::println("{:<9} vida {:>2}/{:<2} velocidade {} dano {} {}", i.tipo->nome, i.vida, i.tipo->vida,
                 i.tipo->velocidade, i.tipo->dano, i.tipo->fala);
} catch (const std::exception& e) {
  std::println("erro em tipos.txt: {}", e.what());
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
aspirador vida 10/10 velocidade 2 dano 1 vruum
turbo     vida  3/10 velocidade 5 dano 1 VRUUUM
turbo     vida 10/10 velocidade 5 dano 1 VRUUUM
chefe     vida 80/80 velocidade 5 dano 4 VRUUUM
```

O `chefe` partiu do `turbo`, que partiu do `aspirador`, e mudou só vida e dano. A "herança" agora acontece entre **dados**, na leitura. Em jogo, todos são o mesmo tipo de C++, e cabem em um `std::vector` contíguo, sem [chamada virtual](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp).

Trocar um número não recompila nada:

```bash
sed -i 's/vida=10/vida=12/' tipos.txt && ./jogo | head -2
```

```text saída
aspirador vida 12/12 velocidade 2 dano 1 vruum
turbo     vida  5/12 velocidade 5 dano 1 VRUUUM
```

O `turbo` também mudou, porque herdou a vida nova.

## E se o arquivo estiver errado?

```bash
echo "gato vidas=7" >> tipos.txt && ./jogo
```

```text saída
erro em tipos.txt: gato: não conheço 'vidas'
```

Quem edita esse arquivo não é programador. A mensagem precisa dizer **qual** linha e **o que** estava errado. Recusar o campo desconhecido é melhor que ignorá-lo: `vidas` no lugar de `vida` passaria despercebido por semanas.

## Parentes

| Padrão | O que compartilha |
| --- | --- |
| [Flyweight](/conceitos/flyweight-mil-arvores-um-modelo-em-cpp) | O foco é a **memória**: dados grandes guardados uma vez |
| Type Object | O foco é criar **espécies** sem código |
| [Registro de tipos](/conceitos/factory-e-registro-de-tipos-em-cpp) | Classes de verdade, escolhidas pelo nome |

Os três costumam andar juntos. Um tipo lido do arquivo pode trazer `comportamento=voar`, e o registro acha a função que voa.

## Limites

O dado descreve **quanto**, e não **como**. Quando o arquivo começa a ganhar `se`, `senão` e contas, você está inventando uma linguagem de programação. É a hora de usar um [script](/conceitos/por-que-usar-uma-linguagem-de-script) de verdade.

Projetos reais usam [JSON](/conceitos/json-e-formatos-binarios) ou uma tabela no lugar deste formato caseiro. As engines trazem editores para isso; na Unreal, são os [Data Assets](/conceitos/data-assets-e-data-tables-na-unreal).

> [!atencao] O ponteiro para o tipo
>
> O inimigo guarda o endereço da carta. Se você reler o arquivo com o jogo aberto e apagar os tipos antigos, todos os inimigos ficam com um endereço morto. Atualize o conteúdo **no lugar**, ou guarde um número no lugar do ponteiro.
