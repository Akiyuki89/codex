> [!definicao]
>
> O **ciclo de vida** é a lista de funções que a engine chama em um Actor, sempre na mesma ordem: **construtor**, **OnConstruction**, **PostInitializeComponents**, **BeginPlay**, **Tick** a cada quadro e **EndPlay** no fim. Saber a ordem é saber onde escrever cada linha.

> [!analogia] A barraca da feira
>
> De madrugada, o feirante **monta a barraca**, sem freguês nenhum. Depois arruma as frutas conforme o espaço daquele dia. Às sete, **abre** e começa a atender. Ao meio-dia **fecha**: guarda a balança, desmonta, paga a vaga. Mais tarde passa o caminhão da limpeza. Cobrar fiado de madrugada não funciona: não há ninguém na rua.

```animacao
barraca-da-feira-cpp
```

## A ordem

**Um Actor criado com SpawnActor**

```fluxo
Construtor | Cria os componentes e os valores de fábrica
OnConstruction | Ajusta a aparência. Roda também no editor, a cada mudança
PostInitializeComponents | As peças já foram iniciadas
BeginPlay | O jogo começou para este Actor
Tick | Uma vez por quadro, se estiver ligado
EndPlay | Saiu: destruído, fase trocada ou jogo fechado
Coletor de lixo | Algum tempo depois, a memória é devolvida
```

Um Actor que já estava na fase, gravado no disco, pula parte do caminho: no lugar da criação ele passa pelo `PostLoad`, e daí em diante segue igual.

| Quero | Onde |
| --- | --- |
| Criar componentes | Construtor |
| Mudar cor e tamanho conforme uma opção do editor | `OnConstruction` |
| Ligar um evento de um componente meu | `PostInitializeComponents` ou `BeginPlay` |
| Procurar o jogador, ligar um relógio, tocar som | `BeginPlay` |
| Desligar relógio, avisar quem me observava | `EndPlay` |

## Por que o construtor não serve para tudo

O construtor roda **antes do jogo**, para montar o objeto-modelo da classe. Este programa em C++ comum imita a engine, com um mundo que guarda um modelo e faz cópias:

```cpp vida.cpp
#include <memory>
#include <print>
#include <string>
#include <vector>

struct Mundo;

struct Aspirador {
  std::string nome = "modelo";
  float velocidade = 300;
  Mundo* mundo = nullptr;
  Aspirador() { std::println("construtor     mundo? {}", mundo != nullptr); }
  void beginPlay() { std::println("BeginPlay      {} a {} cm/s, mundo? {}", nome, velocidade, mundo != nullptr); }
  void endPlay(const char* motivo) { std::println("EndPlay        {} ({})", nome, motivo); }
};

struct Mundo {
  std::vector<std::unique_ptr<Aspirador>> atores;
  Aspirador& criar(const Aspirador& modelo, std::string nome, float velocidade) {
    auto novo = std::make_unique<Aspirador>(modelo);     // copia os valores de fábrica
    novo->nome = std::move(nome);
    novo->mundo = this;
    novo->velocidade = velocidade;                       // a janela do "deferred"
    atores.push_back(std::move(novo));
    atores.back()->beginPlay();
    return *atores.back();
  }
  ~Mundo() { for (auto& a : atores) a->endPlay("a fase fechou"); }
};

int main() {
  std::println("-- a engine abriu, sem jogo nenhum");
  const Aspirador modelo;
  std::println("-- Play");
  Mundo fase;
  fase.criar(modelo, "Ze", modelo.velocidade);
  fase.criar(modelo, "Turbo", 900);
}
```

```bash
g++ -std=c++23 -Wall -Wextra vida.cpp -o vida && ./vida
```

```text saída
-- a engine abriu, sem jogo nenhum
construtor     mundo? false
-- Play
BeginPlay      Ze a 300 cm/s, mundo? true
BeginPlay      Turbo a 900 cm/s, mundo? true
EndPlay        Ze (a fase fechou)
EndPlay        Turbo (a fase fechou)
```

O construtor falou **antes do Play**, e sem mundo. Na Unreal, `GetWorld()` dentro de um construtor tem o mesmo problema: muitas vezes devolve nulo. Uma busca pelo jogador ali derruba o editor na abertura.

Uma diferença: na engine, o construtor roda de novo para cada objeto, e depois os valores do modelo são copiados por cima.

## Escrever as duas pontas

```cpp Bateria.cpp trecho
void ABateria::BeginPlay() {
  Super::BeginPlay();                       // a engine também tem trabalho aqui
  Area->OnComponentBeginOverlap.AddDynamic(this, &ABateria::AoEncostar);
  GetWorldTimerManager().SetTimer(Relogio, this, &ABateria::Piscar, 0.5f, true);
}

void ABateria::EndPlay(const EEndPlayReason::Type Motivo) {
  GetWorldTimerManager().ClearTimer(Relogio);
  Super::EndPlay(Motivo);
}
```

O `Motivo` distingue a destruição (`Destroyed`), a troca de fase (`LevelTransition`), a parte do mundo que foi descarregada (`RemovedFromWorld`) e o fim do teste no editor (`EndPlayInEditor`). Largar moedas ao morrer, por exemplo, só faz sentido no primeiro caso.

## Ajustar antes de começar

Às vezes o `BeginPlay` precisa de um valor que só quem criou conhece. O `SpawnActor` comum chama o `BeginPlay` antes de devolver o objeto, e aí é tarde. A saída é criar em duas etapas:

```cpp Chocadeira.cpp trecho
AAspirador* Novo = GetWorld()->SpawnActorDeferred<AAspirador>(Classe, Lugar);
if (Novo) {
  Novo->Velocidade = 900.0f;                // ainda não houve BeginPlay
  Novo->FinishSpawning(Lugar);              // agora sim
}
```

## A ordem entre dois Actors

Dentro de um Actor a ordem é fixa. **Entre** dois, não conte com ela: o `BeginPlay` da porta pode vir antes ou depois do da chave. Se um precisa do outro pronto, prefira um aviso. Quem termina de se preparar [dispara um evento](/conceitos/delegates-e-eventos-na-unreal), e quem espera escuta.

> [!atencao] Esquecer o Super
>
> Ao escrever a sua versão de `BeginPlay`, `Tick` ou `EndPlay`, chame a da classe-mãe com `Super::`. Sem isso a engine deixa de fazer a parte dela: o `BeginPlay` do Blueprint não dispara, ou os componentes ficam parados. O código compila, e o defeito parece outro.
