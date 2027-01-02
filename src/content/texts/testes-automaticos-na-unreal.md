> [!definicao]
>
> **Teste automático** é um programa que usa o seu programa e confere a resposta. A Unreal traz um sistema pronto, o **Automation Test Framework**: você escreve o teste em C++ ou em uma fase, e uma janela do editor, ou a linha de comando, roda todos e mostra os que falharam.

> [!analogia] A máquina que senta na poltrona
>
> Na fábrica de móveis há um braço com um peso em forma de gente. Ele **senta na poltrona**, levanta, senta, cinquenta mil vezes. Não reclama e não esquece. Quando a mola nova range na volta 812, o aviso sai ali, e não na sala do cliente. Para saber se a cor ficou bonita, ainda chamam uma pessoa.

```animacao
poltrona-testada-cpp
```

## Três alturas

| Teste | Precisa de | Demora | Responde |
| --- | --- | --- | --- |
| Da regra | Nada da engine | Milésimos | "Com 20 de escudo, 50 de dano tira quanto?" |
| Automation | A engine aberta | Milésimos a segundos | "O componente de vida dispara o evento ao chegar a zero?" |
| Functional | Uma fase carregada | Segundos | "O aspirador chega à sala e para na porta?" |

Tenha muitos do primeiro e poucos do último. Para o primeiro existir, a conta precisa morar em uma função comum, que não recebe Actor nenhum. É o assunto de [Testar código de jogo](/conceitos/testar-codigo-de-jogo).

## Um teste com a macro

```cpp VidaTest.cpp trecho
#include "Misc/AutomationTest.h"
#include "VidaComponent.h"

#if WITH_DEV_AUTOMATION_TESTS

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FVidaNaoPassaDeZero, "Faisca.Vida.NaoPassaDeZero",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::ProductFilter)

bool FVidaNaoPassaDeZero::RunTest(const FString& Parametros) {
  UVidaComponent* Vida = NewObject<UVidaComponent>();
  Vida->Encher(100.0f);
  Vida->Ferir(250.0f);
  TestEqual(TEXT("vida depois de um dano enorme"), Vida->PegarAtual(), 0.0f);
  TestTrue(TEXT("morreu"), Vida->Morreu());
  return true;                       // as falhas já foram anotadas pelos TestEqual
}

#endif
```

Guarde em `Private/Tests`, com o nome da classe mais `Test`. O texto com pontos vira uma árvore na janela de testes. O `#if` tira tudo da versão final. Compile e rode no seu projeto.

## Como a macro se inscreve sozinha

Você não escreve em lugar nenhum a lista de testes. Cada macro cria um **objeto global**, e o construtor dele se registra antes do `main`. Em C++ comum:

```cpp registro.cpp
#include <print>
#include <string>
#include <vector>

struct Teste;
std::vector<Teste*>& lista() { static std::vector<Teste*> l; return l; }   // criada no primeiro uso

struct Teste {
  std::string nome;
  int falhas = 0;
  explicit Teste(std::string n) : nome(std::move(n)) { lista().push_back(this); }
  virtual ~Teste() = default;
  virtual void rodar() = 0;
  void igual(const char* oque, int veio, int esperado) {
    if (veio == esperado) return;
    ++falhas;
    std::println("    {}: esperava {}, veio {}", oque, esperado, veio);
  }
};

#define TESTE(Classe, Nome) \
  struct Classe : Teste { Classe() : Teste(Nome) {} void rodar() override; } Classe##_unico; \
  void Classe::rodar()

int danoFinal(int dano, int escudo) { return dano - escudo; }              // tem um defeito

TESTE(EscudoReduz, "Faisca.Dano.EscudoReduz") { igual("50 com escudo 20", danoFinal(50, 20), 30); }
TESTE(NuncaCura, "Faisca.Dano.NuncaCura") { igual("10 com escudo 20", danoFinal(10, 20), 0); }

int main() {
  int ruins = 0;
  for (Teste* t : lista()) {
    t->rodar();
    std::println("{} {}", t->falhas ? "FALHOU" : "passou", t->nome);
    ruins += t->falhas > 0;
  }
  return ruins;
}
```

```bash
g++ -std=c++23 -Wall -Wextra registro.cpp -o registro && ./registro
```

```text saída
passou Faisca.Dano.EscudoReduz
    10 com escudo 20: esperava 0, veio -10
FALHOU Faisca.Dano.NuncaCura
```

O `main` não cita nenhum teste, e achou os dois. Achou também o defeito: um dano fraco contra um escudo forte **curava** o inimigo. E o programa terminou com um número diferente de zero, que é como a máquina da equipe sabe que falhou.

## Spec: o teste que se lê

Com muitos casos parecidos, o formato **Spec** separa o preparo das perguntas:

```cpp Mochila.spec.cpp trecho
BEGIN_DEFINE_SPEC(FMochilaSpec, "Faisca.Mochila",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::ProductFilter)
  TSharedPtr<FMochila> Mochila;
END_DEFINE_SPEC(FMochilaSpec)

void FMochilaSpec::Define() {
  Describe("Guardar", [this]() {
    BeforeEach([this]() { Mochila = MakeShared<FMochila>(/*vagas*/ 2); });
    It("deve aceitar enquanto houver vaga", [this]() {
      TestTrue("coube", Mochila->Guardar(TEXT("Chave")));
    });
    It("deve recusar quando está cheia", [this]() {
      Mochila->Guardar(TEXT("A"));
      Mochila->Guardar(TEXT("B"));
      TestFalse("coube", Mochila->Guardar(TEXT("C")));
    });
  });
}
```

O `BeforeEach` roda antes de **cada** `It`, e assim um caso não suja o outro.

## Uma fase que se testa

Ligue o plugin **Functional Testing Editor**. Crie uma fase pequena com o aspirador e uma porta, e ponha nela um Actor **Functional Test**. No Blueprint dele, mande o aspirador andar e termine com *Finish Test*, dizendo se deu certo. Há um tempo máximo: se ninguém terminar, o teste falha.

## Rodar

No editor: **Tools, Test Automation**, marque e clique em **Start Tests**. Na máquina da equipe, sem tela:

```bash
UnrealEditor-Cmd Faisca.uproject -ExecCmds="Automation RunTest Faisca;Quit" \
  -unattended -nullrhi -log -ReportExportPath="Relatorio"
```

No Windows, escreva em uma linha só. `Faisca` roda tudo o que começa com esse nome. O `-nullrhi` abre a engine sem placa de vídeo, e por isso os testes de imagem ficam de fora. O relatório sai em JSON e HTML.

> [!atencao] Testar o que muda toda semana
>
> Um teste que confere se o inimigo tem exatamente 300 de velocidade quebra a cada ajuste do designer, e logo alguém o desliga. Confira a **regra**: "o irritado é mais rápido do que o calmo". Os números ficam livres para mudar.
