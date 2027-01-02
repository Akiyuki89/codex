> [!definicao]
>
> O **coletor de lixo** é a parte da Unreal que libera a memória dos objetos do tipo `UObject`. De tempos em tempos ele parte de um grupo inicial, segue os ponteiros que conhece e marca tudo o que alcança. **O que ficou sem marca é apagado.** Por isso você não escreve `delete`.

> [!analogia] O balão de gás
>
> Na festa, cada criança segura o barbante de um **balão**. Enquanto houver uma mão no barbante, ele fica. Quando a última mão solta, ele sobe e some. Uma criança que só **olha** para o balão não o segura. E quem amarrou com linha transparente, que ninguém vê, vai levar um susto.

```animacao
balao-de-gas-cpp
```

## O coletor em miniatura

Este programa em C++ comum faz o que a engine faz: marca o que alcança e varre o resto.

```cpp coletor.cpp
#include <memory>
#include <print>
#include <string>
#include <vector>

struct Objeto {
  std::string nome;
  std::vector<Objeto*> segura;      // os ponteiros que o coletor conhece (UPROPERTY)
  Objeto* escondido = nullptr;      // um ponteiro sem etiqueta
  bool marcado = false;
};

std::vector<std::unique_ptr<Objeto>> todos;

Objeto* novo(std::string nome) {
  todos.push_back(std::make_unique<Objeto>(Objeto{std::move(nome), {}}));
  return todos.back().get();
}

void marcar(Objeto* o) {
  if (o->marcado) return;           // já visitado: é o que impede a volta sem fim
  o->marcado = true;
  for (Objeto* outro : o->segura) marcar(outro);
}

void coletar(Objeto* raiz) {
  for (auto& o : todos) o->marcado = false;
  marcar(raiz);
  for (auto& o : todos) if (!o->marcado) std::println("  recolhido: {}", o->nome);
  std::erase_if(todos, [](auto& o) { return !o->marcado; });
}

int main() {
  Objeto* fase = novo("fase");
  Objeto* robo = novo("robo");
  Objeto* mochila = novo("mochila");
  Objeto* chave = novo("chave");
  fase->segura = {robo};
  robo->segura = {mochila};
  robo->escondido = chave;          // só um ponteiro comum aponta para ela

  Objeto* a = novo("par A");        // dois que se seguram, e mais ninguém
  Objeto* b = novo("par B");
  a->segura = {b};
  b->segura = {a};

  std::println("primeira passada");
  coletar(fase);
  fase->segura.clear();             // o robô saiu da fase
  std::println("segunda passada");
  coletar(fase);
  std::println("sobraram {}", todos.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra coletor.cpp -o coletor && ./coletor
```

```text saída
primeira passada
  recolhido: chave
  recolhido: par A
  recolhido: par B
segunda passada
  recolhido: robo
  recolhido: mochila
sobraram 1
```

Repare em dois casos. A **chave** foi recolhida com o robô ainda vivo, porque ele a guardava em um ponteiro que o coletor não vê. E o **par** foi embora mesmo um segurando o outro: com [shared_ptr](/conceitos/shared-ptr-e-weak-ptr-em-cpp), essa dupla ficaria na memória para sempre.

## Os ponteiros, um por um

| Tipo | Segura? | Use quando |
| --- | --- | --- |
| `TObjectPtr<T>` com `UPROPERTY` | Sim | Um objeto guarda outro: o caso comum |
| `TWeakObjectPtr<T>` | Não | Só observa, e o alvo pode sumir |
| `TSoftObjectPtr<T>` | Não | Aponta para um [arquivo que talvez nem esteja carregado](/conceitos/carregar-assets-referencias-fortes-e-fracas-na-unreal) |
| `TStrongObjectPtr<T>` | Sim | Uma classe que não é `UObject` precisa segurar um |
| `T*` comum | Não | Variável local e parâmetro de função |

```cpp Robo.h trecho
UPROPERTY()
TObjectPtr<UMochila> Mochila;            // enquanto o robô viver, ela vive

UPROPERTY()
TArray<TObjectPtr<AActor>> Seguidores;   // a lista também precisa da etiqueta

TWeakObjectPtr<AActor> UltimoAlvo;       // pode desaparecer, e tudo bem
```

Para o que **não** é `UObject`, como uma classe de cálculo sua, existem `TUniquePtr`, `TSharedPtr` e `TWeakPtr`, primos dos da biblioteca padrão. Não misture os dois mundos: um `TSharedPtr` para um `UObject` briga com o coletor.

## Destruído não é o mesmo que apagado

Ao chamar `Destroy()` em um Actor, ele sai da fase na hora. A memória continua lá até a próxima coleta. Nesse intervalo, um ponteiro para ele **não é nulo** e aponta para algo que já morreu no jogo. Por isso a pergunta certa tem duas partes:

```cpp Robo.cpp trecho
if (IsValid(Alvo)) {                     // não é nulo e não foi destruído
  Alvo->Empurrar();
}

if (AActor* A = UltimoAlvo.Get()) {      // o fraco já faz as duas perguntas
  Perseguir(A);
}
```

## Quando a coleta pesa

A busca percorre os objetos, e com dezenas de milhares deles ela aparece como uma engasgada de vez em quando. O que ajuda, na ordem:

1. Criar e destruir menos. Balas e efeitos podem ser [reaproveitados](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp).
2. Preferir `USTRUCT` a `UObject` para dados pequenos, que não precisam do coletor.
3. Medir com o [Unreal Insights](/conceitos/profiling-com-unreal-insights) antes de mexer em opções.

Há um modo que divide a busca por vários quadros, a *coleta incremental*. Na 5.9 a documentação ainda a marca como experimental, e ela exige `TObjectPtr` em todas as propriedades.

> [!atencao] Funciona hoje, cai amanhã
>
> Esquecer o `UPROPERTY()` em um ponteiro não dá erro. O jogo roda, às vezes por um minuto, até o coletor passar. Aí cai em uma linha sem relação nenhuma com o esquecimento. Ao ver uma queda que muda de lugar, a primeira suspeita é um ponteiro sem etiqueta.
