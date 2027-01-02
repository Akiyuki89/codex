> [!definicao]
>
> Uma **referência forte** (*hard*) liga dois arquivos: quando um é carregado, o outro vem junto. Uma **referência fraca** (*soft*) guarda só o **endereço** do arquivo. Ele fica no disco até alguém pedir.

> [!analogia] O piquenique
>
> Uma família vai ao parque e leva tudo no carro: a comida, a churrasqueira, **a geladeira, a mesa da sala**. O carro nem sai do lugar. Outra leva os sanduíches e um papel com o telefone da sorveteria da esquina. Deu vontade, liga. Não deu, ninguém carregou sorvete à toa.

```animacao
piquenique-cpp
```

## A corrente que ninguém viu

Na Unreal, `TObjectPtr<UStaticMesh>` e `TSubclassOf<AChefe>` em uma `UPROPERTY` são referências fortes. Parecem inofensivas, uma por uma. O peso está na corrente. Este programa em C++ comum soma quanto entra na memória ao carregar um arquivo, com tamanhos inventados para o exemplo:

```cpp corrente.cpp
#include <map>
#include <print>
#include <set>
#include <string>
#include <vector>

struct Arquivo { int mega; std::vector<std::string> fortes; };
using Disco = std::map<std::string, Arquivo>;

int carregar(const Disco& d, const std::string& nome, std::set<std::string>& memoria) {
  if (!memoria.insert(nome).second) return 0;        // já estava lá
  int total = d.at(nome).mega;
  for (const std::string& f : d.at(nome).fortes) total += carregar(d, f, memoria);
  return total;
}

int main() {
  Disco d{
      {"BP_Robo", {2, {"SK_Robo", "BP_Loja"}}},     // a loja, só para um Cast
      {"SK_Robo", {40, {}}},
      {"BP_Loja", {1, {"T_Vitrine", "BP_Chefe"}}},  // o chefe, só para a foto
      {"T_Vitrine", {90, {}}},
      {"BP_Chefe", {3, {"SK_Chefe", "M_Musica"}}},
      {"SK_Chefe", {160, {}}},
      {"M_Musica", {25, {}}}};

  std::set<std::string> memoria;
  std::println("forte:  abrir BP_Robo carrega {} MB", carregar(d, "BP_Robo", memoria));
  std::println("        {}", memoria);

  d["BP_Robo"].fortes = {"SK_Robo"};                // a loja virou referência fraca
  memoria.clear();
  std::println("fraca:  abrir BP_Robo carrega {} MB", carregar(d, "BP_Robo", memoria));
  std::println("        {}", memoria);
}
```

```bash
g++ -std=c++23 -Wall -Wextra corrente.cpp -o corrente && ./corrente
```

```text saída
forte:  abrir BP_Robo carrega 321 MB
        {"BP_Chefe", "BP_Loja", "BP_Robo", "M_Musica", "SK_Chefe", "SK_Robo", "T_Vitrine"}
fraca:  abrir BP_Robo carrega 42 MB
        {"BP_Robo", "SK_Robo"}
```

O robô não usa a música do chefe. Ela veio porque o robô aponta para a loja, que aponta para o chefe, que aponta para ela. Cortar **um** elo resolveu.

## Quando usar cada uma

```ramos
Este arquivo é usado...
Sempre que o dono existe, como a malha do robô -> Referência forte
Às vezes, ou é um entre muitos -> Referência fraca
Só para comparar ou identificar -> Um FName ou uma tag
```

| No `.h` | Tipo |
| --- | --- |
| `TObjectPtr<UTexture2D>` | Forte, para um arquivo |
| `TSubclassOf<AActor>` | Forte, para uma classe |
| `TSoftObjectPtr<UTexture2D>` | Fraca, para um arquivo |
| `TSoftClassPtr<AActor>` | Fraca, para uma classe |

No editor, as fortes e as fracas têm a mesma cara: um campo onde se arrasta o arquivo.

## Pedir e esperar

```cpp Loja.cpp trecho
#include "Engine/AssetManager.h"
#include "Engine/StreamableManager.h"

// no .h:
// UPROPERTY(EditDefaultsOnly) TSoftObjectPtr<UTexture2D> Foto;
// TSharedPtr<FStreamableHandle> Pedido;

void ALoja::MostrarFoto() {
  if (Foto.IsNull()) return;                       // ninguém preencheu
  Pedido = UAssetManager::GetStreamableManager().RequestAsyncLoad(
      Foto.ToSoftObjectPath(),
      FStreamableDelegate::CreateUObject(this, &ALoja::FotoChegou));
}

void ALoja::FotoChegou() {
  if (UTexture2D* Imagem = Foto.Get()) {           // agora está na memória
    PorNaVitrine(Imagem);
  }
}
```

É um trecho para o seu projeto. Guarde o `Pedido` enquanto precisar do arquivo: ele o mantém carregado, e permite cancelar. Depois, quem segura é a `UPROPERTY` que passar a apontar para a imagem. Sem nenhum dos dois, o [coletor](/conceitos/coletor-de-lixo-e-ponteiros-da-unreal) pode recolhê-la.

Existe o caminho curto, `Foto.LoadSynchronous()`, que **para o jogo** até o arquivo chegar. Use atrás de uma tela de carregamento. No meio de uma corrida, é uma engasgada.

## Descobrir as correntes

No *Content Browser*, clique no arquivo com o botão direito:

- **Size Map** mostra quadrados do tamanho de tudo o que vem junto;
- **Reference Viewer** desenha quem aponta para quem.

Comece pelo Blueprint do personagem do jogador, que fica sempre na memória. Os culpados de costume são um `Cast` para um Blueprint pesado e uma variável com a classe do chefe. O remédio do primeiro é converter para a **classe-mãe em C++**, que não arrasta malha nem textura.

> [!atencao] No construtor, sempre é forte
>
> O `ConstructorHelpers::FObjectFinder`, comum em exemplos antigos, carrega o arquivo ao montar o objeto-modelo da classe. Ou seja, **quando o módulo abre**, mesmo em uma fase que nunca usa aquilo. Troque por uma `UPROPERTY` preenchida no Blueprint.
