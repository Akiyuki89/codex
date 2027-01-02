> [!definicao]
>
> **Subsistema** é cada parte da engine que precisa ser ligada antes do uso e desligada no fim: registro de mensagens, janela, desenho, som. A regra é ligar **quem é usado antes de quem usa** e desligar exatamente na **ordem contrária**.

> [!analogia] O circo chega à cidade
>
> Primeiro fincam o mastro. Depois sobe a lona, presa nele. Por fim entram as arquibancadas, embaixo da lona. Na hora de ir embora, ninguém arranca o mastro primeiro: **a lona cairia em cima de todos**. Saem as arquibancadas, desce a lona, e o mastro é o último.

```animacao
circo-na-cidade-cpp
```

## Quem precisa de quem

| Subsistema | Precisa de |
| --- | --- |
| Registro (log) | Nada |
| Janela | Registro, para contar o que deu errado |
| Desenho | Janela |
| Recursos | Desenho, porque uma textura mora na placa de vídeo |
| Jogo | Todos |

Lida de cima para baixo, essa tabela é a ordem de ligar. De baixo para cima, a de desligar. O defeito clássico é fechar a janela e só depois devolver as texturas: elas dependiam da janela, e o jogo cai **depois** de o jogador clicar em sair.

## O C++ já conhece essa ordem

Os membros de uma classe são construídos **na ordem em que aparecem** e destruídos na ordem inversa. Com [RAII](/conceitos/raii-em-cpp), cada subsistema liga no construtor e desliga no destrutor. A lista de membros vira a ordem de ligar:

```cpp motor.cpp
#include <print>
#include <stdexcept>
#include <string>

struct Registro {
  Registro() { std::println("+ registro"); }
  ~Registro() { std::println("- registro"); }
  void diz(const std::string& t) { std::println("  [log] {}", t); }
};

struct Janela {
  Registro& log;
  explicit Janela(Registro& r) : log(r) { std::println("+ janela"); log.diz("640x360"); }
  ~Janela() { log.diz("fechando"); std::println("- janela"); }
};

struct Desenho {
  explicit Desenho(Janela&) { std::println("+ desenho"); }
  ~Desenho() { std::println("- desenho"); }
};

struct Som {
  explicit Som(bool temPlaca) {
    if (!temPlaca) throw std::runtime_error("sem placa de som");
    std::println("+ som");
  }
  ~Som() { std::println("- som"); }
};

class Motor {                      // a ordem destas linhas é a ordem de ligar
  Registro registro;
  Janela janela{registro};
  Desenho desenho{janela};
  Som som;
public:
  explicit Motor(bool temPlaca) : som(temPlaca) {}
  void rodar() { std::println("  ... jogando ..."); }
};

int main() {
  {
    Motor m(true);
    m.rodar();
  }
  std::println("\nagora em um aparelho sem som:");
  try {
    Motor m(false);
    m.rodar();
  } catch (const std::exception& e) {
    std::println("não deu para abrir: {}", e.what());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra motor.cpp -o motor && ./motor
```

```text saída
+ registro
+ janela
  [log] 640x360
+ desenho
+ som
  ... jogando ...
- som
- desenho
  [log] fechando
- janela
- registro

agora em um aparelho sem som:
+ registro
+ janela
  [log] 640x360
+ desenho
- desenho
  [log] fechando
- janela
- registro
não deu para abrir: sem placa de som
```

Ninguém escreveu código de encerramento no `Motor`. E veja a segunda parte: o som falhou, e mesmo assim desenho, janela e registro foram desligados na ordem certa. O `- som` não aparece porque ele nunca chegou a ligar.

O `Registro&` guardado dentro da `Janela` deixa a dependência à vista. Ninguém consegue criar uma janela sem ter um registro na mão.

## Falhou: parar ou seguir?

Nem toda falha merece fechar o jogo. Decida por subsistema:

| Se falhar | O que fazer |
| --- | --- |
| Janela ou desenho | Mostrar uma mensagem que o jogador entenda e sair |
| Som | Avisar no registro e seguir mudo |
| Controle | Seguir com o teclado |
| Arquivo de configuração | Usar os valores de fábrica |

"Seguir mudo" pede uma peça que aceita as mesmas chamadas e não faz nada: um `SomMudo`. Assim o resto do jogo não precisa perguntar a toda hora se há som.

## A armadilha das globais

Parece prático declarar `Registro registro;` fora de tudo, em um arquivo, e `Janela janela;` em outro. Dentro de **um** arquivo, as globais nascem na ordem escrita. **Entre** arquivos, o C++ não promete ordem nenhuma. Em um computador o registro nasce antes; em outro, a janela tenta escrever em um registro que ainda não existe. O defeito tem até nome em inglês: *static initialization order fiasco*.

O conserto é o que fizemos: um objeto dono de tudo, criado dentro do `main`.

## O jeito das engines antigas

Você vai encontrar em muito código o par `iniciar()` e `encerrar()`, chamado à mão:

```cpp
registro.iniciar();
janela.iniciar();
desenho.iniciar();
rodar();
desenho.encerrar();
janela.encerrar();
registro.encerrar();
```

Funciona, e deixa a ordem visível em um lugar só. O preço é que nada obriga as duas listas a combinar, e um `return` no meio pula o encerramento inteiro. Se herdar um código assim, confira as duas listas lado a lado.

> [!nao] Fechar rápido
>
> Alguns jogos grandes pulam quase todo o encerramento de propósito: gravam o progresso e saem, porque o sistema operacional recolhe a memória de qualquer forma. É uma escolha válida para o jogador. Enquanto você desenvolve, mantenha o encerramento completo, senão as ferramentas que acham vazamento de memória reclamam de tudo.

> [!atencao] A ordem é a dos membros
>
> Na linha do construtor (`: som(...), janela(...)`), escrever em outra ordem não muda nada: vale a ordem em que os membros foram declarados. Com `-Wall`, o GCC avisa quando as duas não combinam. Leia esse aviso.
