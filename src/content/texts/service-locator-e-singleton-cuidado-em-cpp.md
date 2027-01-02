> [!definicao]
>
> O **[Singleton](/conceitos/singleton)** garante que uma classe tenha **um** objeto e oferece um jeito de alcançá-lo de qualquer lugar. O **Service Locator** ("localizador de serviços") é um balcão onde se pergunta "quem cuida do som?" e se recebe o objeto certo. Os dois são atalhos cômodos, e os dois escondem de quem cada classe depende.

> [!analogia] A caixinha de dinheiro da oficina
>
> Há uma **caixinha** na cozinha, e qualquer um pega trocado. Muito prático. Na sexta, falta dinheiro. Quem pegou? Quando? Para quê? Ninguém sabe, porque **todo mundo podia**. Com um caixa na mão da dona Lúcia, pedir dá um passo a mais, e cada real tem história.

```animacao
caixinha-da-oficina-cpp
```

## O Singleton em C++

Desde o C++11, a forma correta tem uma linha útil, com uma [variável static](/conceitos/variaveis-static-e-funcoes-inline-em-cpp) dentro da função:

```cpp log.cpp
#include <print>
#include <string_view>

class Log {
 public:
  static Log& unico() {
    static Log log;                       // nasce no primeiro uso, uma vez, mesmo com várias threads
    return log;
  }
  void escrever(std::string_view t) { std::println("[{}] {}", ++linhas_, t); }
  Log(const Log&) = delete;
  Log& operator=(const Log&) = delete;

 private:
  Log() = default;
  int linhas_ = 0;
};

int main() {
  Log::unico().escrever("abrindo a janela");
  Log::unico().escrever("carregando a fase 1");
}
```

```bash
g++ -std=c++23 -Wall -Wextra log.cpp -o log && ./log
```

```text saída
[1] abrindo a janela
[2] carregando a fase 1
```

O nascimento é seguro entre threads. Os **métodos**, não: duas threads em `escrever` são uma [corrida](/conceitos/condicao-de-corrida-e-deadlock-em-cpp), e isso é com você.

## A conta que chega

**O teste contamina o seguinte.** O estado global sobrevive de um teste para outro:

```cpp contamina.cpp
#include <print>

struct Placar {
  static Placar& unico() { static Placar p; return p; }
  int pontos = 0;
};

void pegarBateria() { Placar::unico().pontos += 10; }     // nada na assinatura avisa

bool testeUmaBateria() { pegarBateria(); return Placar::unico().pontos == 10; }
bool testeDuasBaterias() { pegarBateria(); pegarBateria(); return Placar::unico().pontos == 20; }

int main() {
  std::println("teste 1: {}", testeUmaBateria() ? "ok" : "FALHOU");
  std::println("teste 2: {}", testeDuasBaterias() ? "ok" : "FALHOU");
}
```

```bash
g++ -std=c++23 -Wall -Wextra contamina.cpp -o contamina && ./contamina
```

```text saída
teste 1: ok
teste 2: FALHOU
```

Os dois testes estão certos. Sozinho, cada um passa. Juntos, o segundo herda os pontos do primeiro.

**A dependência some.** `pegarBateria()` não recebe nada e não devolve nada. Para saber o que ela mexe, é preciso ler o corpo, e o corpo de tudo o que ela chama.

**"Nunca vai haver dois."** Aí vem a tela dividida, com dois placares. Ou o editor, que mostra duas fases lado a lado.

**A ordem do fim.** Objetos `static` morrem depois do `main`, na ordem contrária à do nascimento. Se o som, ao morrer, escreve no log que já morreu, o jogo fecha com um erro que ninguém entende.

## Service Locator

O balcão resolve **um** dos problemas: dá para trocar o serviço.

```cpp balcao.cpp
#include <print>
#include <string_view>

struct Som { virtual ~Som() = default; virtual void tocar(std::string_view) = 0; };
struct Mudo : Som { void tocar(std::string_view) override {} };
struct CaixaDeSom : Som { void tocar(std::string_view s) override { std::println("♪ {}", s); } };

class Balcao {
 public:
  static Som& som() { return *som_; }                    // nunca é nulo
  static void usar(Som* s) { som_ = s ? s : &mudo_; }

 private:
  static inline Mudo mudo_;
  static inline Som* som_ = &mudo_;
};

int main() {
  Balcao::som().tocar("plim");                            // ninguém instalado: silêncio, sem queda
  CaixaDeSom caixa;
  Balcao::usar(&caixa);
  Balcao::som().tocar("plim");
  Balcao::usar(nullptr);                                  // desligou antes de a caixa morrer
  Balcao::som().tocar("plim");
}
```

```bash
g++ -std=c++23 -Wall -Wextra balcao.cpp -o balcao && ./balcao
```

```text saída
♪ plim
```

O `Mudo` é um **objeto nulo**: cumpre a interface e não faz nada. Com ele, ninguém precisa perguntar "há som?" antes de tocar.

Continua valendo a outra metade da crítica. Quem lê `class Inimigo` não vê que ela precisa do balcão.

## Comparar os caminhos

| | Singleton | Service Locator | [Por parâmetro](/conceitos/injecao-de-dependencia-em-cpp) |
| --- | --- | --- | --- |
| Dá para trocar no teste | Não | Sim | Sim |
| Mostra de quem a classe depende | Não | Não | Sim |
| Dois ao mesmo tempo | Não | Não | Sim |
| Digitar | Pouco | Pouco | Mais |

## Quando o atalho é aceitável

```ramos
O que é a coisa?
Log, medição de tempo, asserts -> Global. Não mudam o jogo, só observam
Som, arquivos, janela -> Balcão em jogo pequeno; parâmetro nos maiores
Placar, vida, inventário, fase atual -> Nunca global. É o estado do jogo
```

Uma dúvida comum: "só existe uma janela, então deve ser singleton". Ser **um só** se resolve criando um só, no `main`. O padrão é sobre **proibir** o segundo, e raramente você precisa proibir.

> [!atencao] Sair do buraco aos poucos
>
> Um jogo com quarenta `unico()` não se conserta em um dia. Escolha uma classe, receba o objeto pelo construtor e passe `Placar::unico()` **de fora**, no lugar que a cria. Quem muda é a borda; o miolo fica limpo. Repita na semana seguinte.
