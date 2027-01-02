> [!definicao]
>
> Uma **Gameplay Tag** é uma etiqueta com **níveis separados por ponto**: `Estado.Molhado`, `Inimigo.Aspirador.Turbo`. Um objeto pode ter várias, guardadas em um `FGameplayTagContainer`. As regras do jogo perguntam pelas etiquetas, sem precisar conhecer a classe do objeto.

> [!analogia] As placas do hortifrúti
>
> No corredor está escrito **Frutas**. Na banca, **Frutas, Cítricas**. Na caixa, **Frutas, Cítricas, Limão**. Quem quer uma fruta qualquer serve-se do limão. Quem quer limão não aceita "alguma fruta". E o fiscal põe a etiqueta "promoção" em qualquer caixa, sem mudar o que há dentro.

```animacao
placas-do-hortifruti-cpp
```

## O que elas substituem

```cpp antes.cpp trecho
bool bMolhado, bCongelado, bAtordoado, bImune, bNoChefe, bNaCutscene;   // e a lista cresce
```

Cada estado novo mexe na classe, e cada habilidade precisa conhecer todos. Com tags, a habilidade de choque diz: "exijo `Estado.Molhado`, e não funciona com `Estado.Imune`". Um designer cria `Estado.Grudento` na sexta-feira, sem recompilar.

## Como a busca por nível funciona

Em C++ comum, a regra cabe em uma linha: a tag combina se for **igual** ou se **começar** pela outra mais um ponto.

```cpp tags.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

bool combina(const std::string& tenho, const std::string& pergunta) {
  return tenho == pergunta || tenho.starts_with(pergunta + ".");
}

struct Etiquetas {
  std::vector<std::string> lista;
  bool tem(const std::string& p) const {
    return std::ranges::any_of(lista, [&](const std::string& t) { return combina(t, p); });
  }
  bool temExata(const std::string& p) const { return std::ranges::contains(lista, p); }
};

int main() {
  const Etiquetas turbo{{"Inimigo.Aspirador.Turbo", "Estado.Molhado"}};
  for (const char* p : {"Inimigo", "Inimigo.Aspirador", "Inimigo.Aspirador.Turbo", "Inimigo.Asp", "Estado.Congelado"})
    std::println("{:<24} tem? {:<6} exata? {}", p, turbo.tem(p), turbo.temExata(p));

  const Etiquetas generico{{"Inimigo.Aspirador"}};
  std::println("o generico responde por Turbo? {}", generico.tem("Inimigo.Aspirador.Turbo"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra tags.cpp -o tags && ./tags
```

```text saída
Inimigo                  tem? true   exata? false
Inimigo.Aspirador        tem? true   exata? false
Inimigo.Aspirador.Turbo  tem? true   exata? true
Inimigo.Asp              tem? false  exata? false
Estado.Congelado         tem? false  exata? false
o generico responde por Turbo? false
```

`Inimigo.Asp` não encontrou nada: os níveis são inteiros, não pedaços de palavra. Na engine não há comparação de letras, porque cada tag é um [FName](/conceitos/fstring-fname-e-ftext-na-unreal) registrado. A resposta é a mesma e sai mais rápido.

## Registrar

Três lugares, e podem conviver:

| Onde | Bom para |
| --- | --- |
| **Project Settings, Gameplay Tags** | Tags que os designers criam; ficam em `Config/DefaultGameplayTags.ini` |
| Arquivos em `Config/Tags` | Separar por assunto, com menos conflito no Git |
| No C++ | Tags que o código cita pelo nome |

No C++, com `GameplayTags` no [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal):

```cpp FaiscaTags.h trecho
#include "NativeGameplayTags.h"
UE_DECLARE_GAMEPLAY_TAG_EXTERN(TAG_Estado_Molhado);
```

```cpp FaiscaTags.cpp trecho
#include "FaiscaTags.h"
UE_DEFINE_GAMEPLAY_TAG_COMMENT(TAG_Estado_Molhado, "Estado.Molhado", "Conduz eletricidade");
```

Daí em diante, um erro de digitação em `TAG_Estado_Molhado` é **erro de compilação**. Com um texto solto no meio do código, seria uma regra que nunca dispara.

## Perguntar

```cpp Choque.cpp trecho
// no .h: UPROPERTY(EditAnywhere) FGameplayTagContainer Etiquetas;

if (Etiquetas.HasTag(TAG_Estado_Molhado)) {
  Dano *= 2.0f;
}
```

| Chamada | Responde sim quando |
| --- | --- |
| `HasTag(T)` | Tem a tag ou uma mais específica |
| `HasTagExact(T)` | Tem exatamente essa |
| `HasAny(C)` | Tem alguma da lista |
| `HasAll(C)` | Tem todas; com a lista vazia, responde sim |

Para perguntas maiores, como "molhado e não imune", existe a `FGameplayTagQuery`, montada no editor. E um objeto de qualquer classe pode mostrar as suas tags pela interface `IGameplayTagAssetInterface`. Os trechos com tipos da engine são para o seu projeto.

## Dar nome aos níveis

- Do geral para o específico: `Dano.Fogo`, e não `Fogo.Dano`.
- Três ou quatro níveis chegam. Mais do que isso, ninguém lembra.
- Comece pela pergunta: se você nunca vai perguntar por `Inimigo.Aspirador`, o nível do meio não serve.
- Ao renomear, use o botão do gerenciador de tags. Ele deixa um redirecionamento para os arquivos antigos.

> [!atencao] Tag não é contador
>
> O container guarda se a etiqueta está lá, e não quantas vezes foi posta. Dois venenos põem `Estado.Envenenado`; o primeiro acaba e **retira a tag com o outro ainda ativo**. O GAS conta por você. Fora dele, guarde um número por efeito e tire a etiqueta quando chegar a zero.
