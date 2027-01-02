> [!definicao]
>
> **`std::unordered_map`** tem as mesmas operações do [map](/conceitos/map-e-set-em-cpp) e **não mantém ordem**. Em troca, acha uma chave em **um passo**, em média: uma conta chamada **hash** transforma a chave no número da caixa onde ela mora.

> [!analogia] As caixas de correio do prédio
>
> O carteiro não lê os nomes de todas as caixas. O envelope diz "apartamento **34**", ele vai direto à caixa 34 e pronto, com dez apartamentos ou com mil. O preço: as caixas não estão em ordem alfabética de morador. Se pedirem "a lista dos moradores de A a Z", ele terá de montar uma.

```animacao
caixas-do-predio-cpp
```

## Mesma escrita, outro motor

```cpp texturas.cpp
#include <print>
#include <string>
#include <unordered_map>

struct Textura { int largura, altura; };

class Texturas {
public:
  const Textura& pegar(const std::string& nome) {
    auto it = guardadas_.find(nome);
    if (it == guardadas_.end()) {
      std::println("  lendo {} do disco", nome);
      it = guardadas_.emplace(nome, Textura{64, 64}).first;
    }
    return it->second;
  }

private:
  std::unordered_map<std::string, Textura> guardadas_;
};

int main() {
  Texturas t;
  for (const char* nome : {"parede", "chão", "parede", "parede"}) {
    std::println("pediu {}", nome);
    t.pegar(nome);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra texturas.cpp -o texturas && ./texturas
```

```text saída
pediu parede
  lendo parede do disco
pediu chão
  lendo chão do disco
pediu parede
pediu parede
```

O disco foi lido duas vezes, e não quatro. Guardar o que já foi carregado, com o nome como chave, é um dos usos mais comuns em jogos. Ele cresce no [Gerenciador de recursos](/conceitos/gerenciador-de-recursos-em-jogos).

## A conta por trás

```cpp caixas.cpp
#include <functional>
#include <print>
#include <string>
#include <unordered_set>

int main() {
  std::unordered_set<int> ids;
  ids.max_load_factor(1.0f);
  for (int id : {7, 20, 33, 46, 5}) ids.insert(id);

  std::println("{} itens em {} caixas", ids.size(), ids.bucket_count());
  for (int id : {7, 20, 33, 5}) std::println("{} mora na caixa {}", id, ids.bucket(id));
}
```

```bash
g++ -std=c++23 -Wall -Wextra caixas.cpp -o caixas && ./caixas
```

```text saída
5 itens em 13 caixas
7 mora na caixa 7
20 mora na caixa 7
33 mora na caixa 7
5 mora na caixa 5
```

Com 13 caixas, o GCC usa o resto da divisão do número por 13. O 7, o 20 e o 33 caíram **na mesma**. Isso se chama **colisão**, e é normal: dentro da caixa, ele compara um por um. Enquanto as caixas têm poucos itens, tudo é rápido. Quando a média passa de um por caixa, o contêiner arranja mais caixas e **redistribui todo mundo**.

A estrutura inteira, feita do zero, está em [Implementar uma tabela hash](/conceitos/implementar-uma-tabela-hash).

## Reservar

Se você sabe que virão dez mil, diga antes. Nenhuma redistribuição acontece no meio:

```cpp reserva.cpp
#include <print>
#include <unordered_map>

int main() {
  std::unordered_map<int, int> sem, com;
  com.reserve(10'000);

  int mudancas_sem = 0, mudancas_com = 0;
  for (int i = 0; i < 10'000; ++i) {
    auto a = sem.bucket_count(), b = com.bucket_count();
    sem[i] = i;
    com[i] = i;
    mudancas_sem += a != sem.bucket_count();
    mudancas_com += b != com.bucket_count();
  }
  std::println("sem reserve: {} redistribuições", mudancas_sem);
  std::println("com reserve: {}", mudancas_com);
}
```

```bash
g++ -std=c++23 -Wall -Wextra reserva.cpp -o reserva && ./reserva
```

```text saída
sem reserve: 10 redistribuições
com reserve: 0
```

Cada redistribuição é uma travadinha em potencial no meio do quadro.

## Qual dos dois?

```cpp mede.cpp
#include <chrono>
#include <map>
#include <print>
#include <random>
#include <unordered_map>
#include <vector>

template <typename Mapa>
double procurar(const std::vector<int>& chaves) {
  Mapa m;
  for (int c : chaves) m[c] = 1;
  long soma = 0;
  auto inicio = std::chrono::steady_clock::now();
  for (int volta = 0; volta < 3; ++volta) for (int c : chaves) soma += m.find(c)->second;
  double t = std::chrono::duration<double>(std::chrono::steady_clock::now() - inicio).count();
  return soma > 0 ? t : 0;
}

int main() {
  std::mt19937 sorte(7);
  std::vector<int> chaves(200'000);
  for (int& c : chaves) c = static_cast<int>(sorte() >> 1);

  double ordenado = procurar<std::map<int, int>>(chaves);
  double hash = procurar<std::unordered_map<int, int>>(chaves);
  std::println("o unordered_map levou menos da metade do tempo? {}", hash < ordenado / 2);
}
```

```bash
g++ -std=c++23 -O2 mede.cpp -o mede && ./mede
```

```text saída
o unordered_map levou menos da metade do tempo? true
```

Com duzentas mil chaves, a diferença é grande. Com vinte, não se nota.

| | `map` | `unordered_map` |
| --- | --- | --- |
| Achar uma chave | Umas vinte comparações em um milhão | Um passo, em média |
| Ordem ao percorrer | Sim | Nenhuma |
| "O primeiro a partir de x" | Sim | Não |
| A chave precisa de | `<` | `==` e um hash |
| Pior caso | Igual ao normal | Lento, se tudo cair na mesma caixa |
| Depois de inserir | Iteradores valem | Iteradores podem deixar de valer; referências continuam |

> [!nao] Números curtos como chave
>
> Se as chaves são 0, 1, 2, 3... até um limite, nem precisa de hash: um `std::vector` com a chave como índice é imbatível. Guarde o hash para textos e números espalhados.

> [!atencao] Não conte com a ordem
>
> Percorrer um `unordered_map` e gravar em arquivo dá uma ordem hoje e outra com outro compilador. Testes que comparam textos quebram sem motivo. Em jogos que precisam [repetir a mesma partida](/conceitos/lockstep-deterministico-em-jogos), isso separa os jogadores. Ordene antes, ou use `map`.
