> [!definicao]
>
> **TArray**, **TMap** e **TSet** são os recipientes da Unreal. Fazem o papel de `vector`, `unordered_map` e `unordered_set`, com um ganho: etiquetados com `UPROPERTY`, aparecem no editor, são salvos e o coletor de lixo enxerga o que há dentro.

> [!analogia] O varal, o claviculário e a lista da festa
>
> No **varal**, as peças têm ordem: primeira, segunda, terceira. No **claviculário** da portaria, cada gancho tem um nome, e você vai direto ao "salão". Na **lista da festa**, a pergunta é uma só: está aqui? E ninguém entra duas vezes.

```animacao
varal-e-claviculario-cpp
```

## Os três juntos

```cpp Mochila.h trecho
UPROPERTY(EditAnywhere, Category = "Mochila")
TArray<FName> Itens;                       // em ordem, pode repetir

UPROPERTY(EditAnywhere, Category = "Mochila")
TMap<FName, int32> Quantidade;             // nome -> quantas

UPROPERTY()
TSet<FName> SalasVisitadas;                // sem repetir
```

```cpp Mochila.cpp trecho
Itens.Add(TEXT("Chave"));
Quantidade.FindOrAdd(TEXT("Bateria")) += 1;      // cria com zero se não existir
SalasVisitadas.Add(TEXT("Cozinha"));

for (const FName& Item : Itens) {
  UE_LOG(LogTemp, Display, TEXT("%s"), *Item.ToString());
}
if (const int32* Quantas = Quantidade.Find(TEXT("Bateria"))) {
  UE_LOG(LogTemp, Display, TEXT("%d baterias"), *Quantas);
}
```

São trechos para compilar no seu projeto. O asterisco em `*Quantas` é o de sempre: `Find` devolve um **ponteiro**, nulo quando a chave não existe.

## De um nome para o outro

| Com `std::vector` | Com `TArray` |
| --- | --- |
| `push_back(x)` | `Add(x)` |
| `emplace_back(...)` | `Emplace(...)` |
| `size()` | `Num()` |
| `back()` | `Last()` |
| `reserve(n)` | `Reserve(n)` |
| `erase(...)` | `RemoveAt(i)` |
| `std::find_if` | `FindByPredicate(...)` |
| `std::sort` | `Sort()`; para manter empates na ordem, `StableSort()` |
| `clear()`, sem soltar a memória | `Reset()` |

E o que mais confunde no mapa:

| Você escreve | Se a chave não existe |
| --- | --- |
| `Mapa.Find(K)` | Devolve nulo |
| `Mapa.FindRef(K)` | Devolve uma cópia do valor padrão |
| `Mapa.FindOrAdd(K)` | Cria a entrada |
| `Mapa[K]` | **Para o programa** com um erro de verificação |

A última linha é o contrário do `std::map`, em que os colchetes criam a entrada. Quem vem da biblioteca padrão cai nessa uma vez.

## Tirar do meio

Tirar o terceiro de uma lista de mil empurra todos os outros uma casa. Se a ordem não importa, existe um atalho: copie o **último** para o buraco e encurte a lista. Na Unreal é o `RemoveAtSwap`. A diferença, em C++ comum:

```cpp tirar.cpp
#include <print>
#include <string>
#include <utility>
#include <vector>

int mexidas = 0;

void tirarEmOrdem(std::vector<std::string>& v, std::size_t i) {
  for (; i + 1 < v.size(); ++i) { v[i] = std::move(v[i + 1]); ++mexidas; }
  v.pop_back();
}

void tirarTrocando(std::vector<std::string>& v, std::size_t i) {
  if (i + 1 < v.size()) { v[i] = std::move(v.back()); ++mexidas; }
  v.pop_back();
}

int main() {
  const std::vector<std::string> fila{"Ana", "Bia", "Caio", "Davi", "Eva", "Fabio"};

  auto a = fila;
  tirarEmOrdem(a, 1);
  std::println("em ordem: {} ({} mexidas)", a, mexidas);

  mexidas = 0;
  auto b = fila;
  tirarTrocando(b, 1);
  std::println("trocando: {} ({} mexida)", b, mexidas);

  mexidas = 0;
  std::vector<std::string> grande(10000, "x");
  tirarEmOrdem(grande, 1);
  std::println("em ordem, com dez mil: {} mexidas", mexidas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra tirar.cpp -o tirar && ./tirar
```

```text saída
em ordem: ["Ana", "Caio", "Davi", "Eva", "Fabio"] (4 mexidas)
trocando: ["Ana", "Fabio", "Caio", "Davi", "Eva"] (1 mexida)
em ordem, com dez mil: 9998 mexidas
```

O Fabio foi para o lugar da Bia. Para uma lista de inimigos vivos, ninguém nota. Para a ordem do inventário, o jogador reclama.

## Remover enquanto percorre

Tirar um item no meio de um `for (X : Lista)` é erro, e a engine costuma parar o programa com uma mensagem. Dois jeitos corretos:

```cpp Mochila.cpp trecho
Inimigos.RemoveAll([](const AActor* A) { return !IsValid(A); });   // uma linha

for (int32 i = Inimigos.Num() - 1; i >= 0; --i) {                  // de trás para a frente
  if (!IsValid(Inimigos[i])) Inimigos.RemoveAtSwap(i);
}
```

## Uma struct como chave

Para usar um tipo seu como chave de `TMap` ou em um `TSet`, a engine precisa de duas coisas: o `operator==` e uma função `GetTypeHash` que o transforma em número. É a mesma exigência da [tabela de espalhamento](/conceitos/unordered-map-e-unordered-set-em-cpp) padrão, com outro nome. E não conte com a ordem: percorrer um `TMap` não devolve os itens na sequência em que entraram.

> [!atencao] O endereço que muda
>
> Guardar um ponteiro ou referência para um item da lista e depois chamar `Add` é uma armadilha antiga. Se faltar espaço, o `TArray` muda tudo de lugar, e o seu ponteiro fica apontando para a casa velha. Guarde o índice, ou use o ponteiro e largue na mesma função.
