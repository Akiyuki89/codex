> [!definicao]
>
> **Protocol Buffers** (ou *protobuf*) e **FlatBuffers** são formatos binários com **esquema**. O esquema é um arquivo curto que lista os campos. Uma ferramenta o lê e **gera as classes** de gravar e ler. Os dois nasceram no Google, o segundo pensado para jogos.

> [!analogia] Sopa em pó e marmita pronta
>
> A **sopa em pó** ocupa um envelope fino. Na hora de comer, é preciso água, panela e dez minutos. A **marmita pronta** ocupa meia prateleira. Em troca, você abre e a comida já está ali, cada coisa no seu lugar. Protobuf é o envelope. FlatBuffers é a marmita.

```animacao
sopa-em-po-e-marmita-cpp
```

## O que o esquema resolve

No artigo sobre [serialização](/conceitos/o-que-e-serializacao), `salvar` e `abrir` foram escritas à mão, e a ordem precisava bater. Com vinte tipos e três programas (jogo, editor, servidor), alguém vai esquecer uma ponta. O esquema vira a única fonte. Se o campo está nele, as duas pontas o conhecem.

## FlatBuffers na prática

O esquema da fase:

```text fase.fbs
struct Ponto { x:float; y:float; }

table Inimigo {
  tipo:string;
  pos:Ponto;
  vida:int = 1;
}

table Fase {
  nome:string;
  tempo:int = 60;
  inimigos:[Inimigo];
}

root_type Fase;
```

`table` pode ganhar campos no futuro. `struct` é mais compacta e fica congelada para sempre, boa para um ponto ou uma cor. O `= 60` é o valor de quem não escreveu nada.

O programa `flatc`, baixado da página do projeto, gera o cabeçalho `fase_generated.h`:

```cpp fase.cpp
#include <fstream>
#include <iterator>
#include <print>
#include <vector>
#include "fase_generated.h"

void gravar(const char* caminho) {
  flatbuffers::FlatBufferBuilder b;
  Ponto p1(40, 12.5f), p2(80, 12.5f);
  std::vector<flatbuffers::Offset<Inimigo>> lista{
      CreateInimigoDirect(b, "aspirador", &p1, 2),
      CreateInimigoDirect(b, "vassoura", &p2)};            // vida fica no padrão
  b.Finish(CreateFaseDirect(b, "cozinha", 90, &lista));
  std::ofstream(caminho, std::ios::binary).write(reinterpret_cast<const char*>(b.GetBufferPointer()), b.GetSize());
}

int main() {
  gravar("fase.bin");

  std::ifstream arq("fase.bin", std::ios::binary);
  std::vector<char> bytes{std::istreambuf_iterator<char>(arq), {}};
  auto dados = reinterpret_cast<const std::uint8_t*>(bytes.data());

  flatbuffers::Verifier fiscal(dados, bytes.size());
  if (!VerifyFaseBuffer(fiscal)) { std::println("arquivo estragado"); return 1; }

  const Fase* f = GetFase(dados);                          // não copia nada
  std::println("{} bytes | {} | {} s", bytes.size(), f->nome()->c_str(), f->tempo());
  for (const Inimigo* i : *f->inimigos())
    std::println("  {} em ({}, {}), vida {}", i->tipo()->c_str(), i->pos()->x(), i->pos()->y(), i->vida());

  flatbuffers::Verifier cortado(dados, bytes.size() / 2);
  std::println("metade do arquivo passa no fiscal? {}", VerifyFaseBuffer(cortado));
}
```

```bash
flatc --cpp fase.fbs
g++ -std=c++23 fase.cpp -o fase && ./fase
```

```text saída
140 bytes | cozinha | 90 s
  aspirador em (40, 12.5), vida 2
  vassoura em (80, 12.5), vida 1
metade do arquivo passa no fiscal? false
```

`GetFase` devolve um ponteiro para **dentro** dos bytes lidos. Nenhum `string` foi criado, nenhum `vector` foi montado. Uma fase de 50 MB fica utilizável assim que está na memória. O preço: a leitura passa por funções, e alterar os dados no lugar é limitado.

O `Verifier` percorre tudo e confere se cada endereço cai dentro do arquivo. Use sempre que o arquivo puder ter vindo de fora.

## O mesmo em Protocol Buffers

Aqui cada campo tem um **número**. É o número que vai para o arquivo, e não o nome:

```text fase.proto
syntax = "proto3";

message Inimigo {
  string tipo = 1;
  float x = 2;
  float y = 3;
  int32 vida = 4;
}

message Fase {
  string nome = 1;
  int32 tempo = 2;
  repeated Inimigo inimigos = 3;
}
```

```cpp fase_proto.cpp
#include <print>
#include <string>
#include "fase.pb.h"

int main() {
  Fase f;
  f.set_nome("cozinha");
  f.set_tempo(90);
  auto* a = f.add_inimigos();
  a->set_tipo("aspirador"); a->set_x(40); a->set_y(12.5f); a->set_vida(2);
  auto* v = f.add_inimigos();
  v->set_tipo("vassoura"); v->set_x(80); v->set_y(12.5f); v->set_vida(1);

  std::string bytes = f.SerializeAsString();
  Fase lida;
  bool ok = lida.ParseFromString(bytes);                   // aqui os objetos são montados
  std::println("{} bytes | leu: {} | {} | {} inimigos", bytes.size(), ok, lida.nome(), lida.inimigos_size());
}
```

```bash
protoc --cpp_out=. fase.proto
g++ -std=c++23 fase_proto.cpp fase.pb.cc -o fase_proto -lprotobuf && ./fase_proto
```

```text saída
60 bytes | leu: true | cozinha | 2 inimigos
```

Mesmo conteúdo, bem menos bytes. Os números pequenos ocupam um byte só, e não há tabela de endereços.

## Campo novo sem quebrar o antigo

| Regra | FlatBuffers | Protocol Buffers |
| --- | --- | --- |
| Acrescentar campo | No **fim** da `table` | Com um número **nunca usado** |
| Aposentar campo | Marcar `(deprecated)`, sem apagar | Apagar e escrever `reserved 4;` |
| Nunca fazer | Mudar o valor padrão ou a ordem | Reaproveitar um número |
| Arquivo velho, programa novo | O campo vem com o padrão | O campo vem zerado |

## Quando vale a pena

Para um save caseiro, JSON chega. Um esquema se paga quando **vários programas** leem os mesmos dados, quando a fase é grande e precisa abrir na hora (FlatBuffers) ou quando a mensagem viaja pela rede e cada byte conta (Protocol Buffers). Fora dos jogos, o protobuf é muito usado entre servidores, como mostra [Protocol Buffers](/conceitos/protocol-buffers), na trilha de gRPC.

> [!atencao] Código gerado não se edita
>
> `fase_generated.h` e `fase.pb.h` são refeitos a cada mudança do esquema. O que você escrever neles desaparece. Mude o esquema, rode a ferramenta e deixe esse passo no CMake.
