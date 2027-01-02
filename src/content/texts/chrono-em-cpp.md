> [!definicao]
>
> **`std::chrono`** é a parte da biblioteca que cuida do tempo. Ela tem três peças: **durações** ("250 milésimos"), **instantes** ("agora") e **relógios**, que dizem que instante é este. Cada duração sabe a própria **unidade**, e o compilador converte ou reclama.

> [!analogia] O cronômetro e o relógio da parede
>
> Para saber quanto demora pintar um carrinho, seu Tião usa o **cronômetro**: ele só sabe contar para a frente. Para saber se a loja do lado já fechou, olha o **relógio da parede**. Um dia alguém acertou o relógio da parede no meio da pintura, e a conta deu que a pintura levou **menos três minutos**.

```animacao
cronometro-e-relogio-cpp
```

## Números com unidade

```cpp unidades.cpp
#include <chrono>
#include <print>

using namespace std::chrono_literals;

int main() {
  auto recarga = 2s;
  auto total = recarga + 500ms;
  std::println("{}", total);
  std::println("{}", 90min + 30s);

  std::println("{}", total > 2s);

  auto inteiros = std::chrono::duration_cast<std::chrono::seconds>(total);
  std::chrono::duration<double> quebrados = total;
  std::println("{} ou {}", inteiros, quebrados);
  std::println("só o número: {}", total.count());
}
```

```bash
g++ -std=c++23 -Wall -Wextra unidades.cpp -o unidades && ./unidades
```

```text saída
2500ms
5430s
true
2s ou 2.5s
só o número: 2500
```

- `2s`, `500ms` e `90min` são números com sobrenome. O `using namespace std::chrono_literals` liga essa escrita.
- Somar segundos com milésimos deu milésimos, **sem conta sua**.
- Passar de milésimos para segundos inteiros perde informação. Por isso não é automático: `duration_cast` diz "eu sei, pode cortar".
- `std::chrono::duration<double>` são segundos com vírgula. É o formato que os jogos usam.

Quantas vezes um `float tempo` foi usado como segundos por uma pessoa e como milésimos por outra? Com `chrono`, essa dúvida não existe.

## Medir

```cpp medir.cpp
#include <chrono>
#include <print>
#include <thread>

int main() {
  using Relogio = std::chrono::steady_clock;
  using namespace std::chrono_literals;

  auto inicio = Relogio::now();
  std::this_thread::sleep_for(50ms);
  auto passou = Relogio::now() - inicio;

  std::println("passou dos 50 ms? {}", passou >= 50ms);
  std::println("passou de 1 s?    {}", passou > 1s);
}
```

```bash
g++ -std=c++23 -Wall -Wextra medir.cpp -o medir && ./medir
```

```text saída
passou dos 50 ms? true
passou de 1 s?    false
```

Instante menos instante dá uma duração. `sleep_for` **dorme pelo menos** aquele tempo, e quase sempre um pouco mais: o sistema acorda o programa quando puder. Por isso o laço de um jogo não confia nele para acertar o passo.

| Relógio | Serve para | Pode voltar no tempo? |
| --- | --- | --- |
| `steady_clock` | Medir quanto demorou | Nunca |
| `system_clock` | Data e hora | Sim, quando alguém acerta o relógio |
| `high_resolution_clock` | Evite: é um apelido de um dos dois | Depende do compilador |

## O tempo de um quadro

```cpp quadro.cpp
#include <chrono>
#include <print>

class Cronometro {
public:
  double quadro() {
    auto agora = Relogio::now();
    std::chrono::duration<double> dt = agora - ultimo_;
    ultimo_ = agora;
    return dt.count();
  }

private:
  using Relogio = std::chrono::steady_clock;
  Relogio::time_point ultimo_ = Relogio::now();
};

int main() {
  Cronometro c;
  double total = 0;
  for (int i = 0; i < 1000; ++i) total += c.quadro();
  std::println("mil quadros vazios couberam em 16 ms? {}", total < 0.016);
}
```

```bash
g++ -std=c++23 -Wall -Wextra quadro.cpp -o quadro && ./quadro
```

```text saída
mil quadros vazios couberam em 16 ms? true
```

Esse `dt` é a peça central de [Mover com delta time](/conceitos/mover-com-delta-time). Bibliotecas como a raylib já entregam o valor pronto.

## Datas

```cpp datas.cpp
#include <chrono>
#include <print>

int main() {
  using namespace std::chrono;

  sys_days lancamento = 2027y / 10 / 15;
  sys_days hoje = 2027y / 1 / 1;
  std::println("faltam {}", lancamento - hoje);
  std::println("{:%d/%m/%Y}", lancamento);

  year_month_day ymd{hoje + days{45}};
  std::println("daqui a 45 dias: {}", ymd);
  std::println("29/02/2027 existe? {}", (2027y / 2 / 29).ok());

  auto sessao = 3725s;
  std::println("tempo de jogo {:%H:%M:%S}", sessao);
}
```

```bash
g++ -std=c++23 -Wall -Wextra datas.cpp -o datas && ./datas
```

```text saída
faltam 287d
15/10/2027
daqui a 45 dias: 2027-02-15
29/02/2027 existe? false
tempo de jogo 01:02:05
```

- `2027y / 10 / 15` é uma data: ano, mês, dia.
- `sys_days` conta dias, e subtrair dois dá a diferença, com anos bissextos e tudo.
- `.ok()` confere se a data existe. O C++ deixa montar 29 de fevereiro de 2027 e não reclama sozinho.
- `{:%d/%m/%Y}` usa as mesmas letras do [std::format](/conceitos/format-e-a-formatacao-de-texto-em-cpp).

Para saber que dia é hoje: `floor<days>(system_clock::now())`. O resultado vem no horário universal (UTC), que não é o de Brasília. Com fuso:

```cpp fuso.cpp
#include <chrono>
#include <print>

int main() {
  using namespace std::chrono;
  sys_seconds torneio = sys_days{2027y / 1 / 1} + 23h;
  std::println("São Paulo: {:%d/%m %H:%M}", zoned_time{"America/Sao_Paulo", torneio});
  std::println("Tóquio:    {:%d/%m %H:%M}", zoned_time{"Asia/Tokyo", torneio});
}
```

```bash
g++ -std=c++23 -Wall -Wextra fuso.cpp -o fuso && ./fuso
```

```text saída
São Paulo: 01/01 20:00
Tóquio:    02/01 08:00
```

Guarde e envie sempre o horário universal. Converta na hora de mostrar.

> [!nao] Contagem regressiva que não depende do relógio
>
> Em um jogo, "recarga de 2 segundos" costuma ser um `double` que diminui com o `dt` de cada quadro. Assim a [pausa e a câmera lenta](/conceitos/pausa-camera-lenta-e-tempo-do-jogo) funcionam. Guardar o instante do relógio faria a recarga andar com o jogo pausado.

> [!atencao] system_clock para medir
>
> Funciona cem vezes e falha no dia em que o computador acerta a hora pela internet no meio da conta. O jogo recebe um quadro de menos dois segundos e Faísca anda para trás. Para medir, `steady_clock`.
