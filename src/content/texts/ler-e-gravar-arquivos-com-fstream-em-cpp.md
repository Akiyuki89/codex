> [!definicao]
>
> O cabeçalho **`<fstream>`** trata um arquivo como uma torneira de texto, igual ao teclado e à tela. **`std::ofstream`** grava, **`std::ifstream`** lê. O objeto abre o arquivo ao nascer e **fecha ao morrer**.

> [!analogia] O caderno de recados
>
> O caderno da oficina fica na gaveta. Para usar: **abra, escreva, feche e guarde**. Se a gaveta estiver trancada, não adianta escrever no ar. Se alguém abre na primeira página com a borracha na mão, os recados de ontem somem. E recado em folha solta, que não voltou para a gaveta, não existe amanhã.

```animacao
caderno-de-recados-cpp
```

## Gravar e ler

```cpp salvar.cpp
#include <fstream>
#include <print>
#include <string>

int main() {
  {
    std::ofstream saida("salvo.txt");
    if (!saida) {
      std::println("não consegui criar o arquivo");
      return 1;
    }
    std::println(saida, "fase=3");
    std::println(saida, "vida=80");
    saida << "nome=Faísca\n";
  }

  std::ifstream entrada("salvo.txt");
  std::string linha;
  while (std::getline(entrada, linha)) std::println("li: {}", linha);
}
```

```bash
g++ -std=c++23 -Wall -Wextra salvar.cpp -o salvar && ./salvar
```

```text saída
li: fase=3
li: vida=80
li: nome=Faísca
```

- O bloco `{ }` em volta da gravação faz `saida` morrer, e o arquivo é fechado antes da leitura. É [RAII](/conceitos/raii-em-cpp) outra vez.
- `std::println` aceita o arquivo como primeiro argumento. O `<<` também serve.
- `std::getline` devolve algo que vale "falso" quando acabam as linhas. É a forma certa do laço.

O arquivo foi criado na pasta **de onde o programa foi chamado**, que pode não ser a pasta do programa. Para escolher o lugar, veja [std::filesystem](/conceitos/filesystem-em-cpp).

## Quando não abre

Um arquivo que não existe não derruba nada. Ele só não entrega linhas:

```cpp falta.cpp
#include <fstream>
#include <print>
#include <string>

int main() {
  std::ifstream entrada("fase99.txt");
  std::string linha;
  int linhas = 0;
  while (std::getline(entrada, linha)) ++linhas;
  std::println("linhas: {}", linhas);
  std::println("abriu? {}", entrada.is_open());
}
```

```bash
g++ -std=c++23 -Wall -Wextra falta.cpp -o falta && ./falta
```

```text saída
linhas: 0
abriu? false
```

Sem a última linha, parece que o mapa está vazio, e a pessoa procura o defeito no desenho. Comece toda leitura por `if (!entrada)`.

## Os modos

| Abertura | O que faz |
| --- | --- |
| `std::ofstream f("x")` | Cria, ou **apaga** o que havia |
| `std::ofstream f("x", std::ios::app)` | Acrescenta no fim |
| `std::ifstream f("x")` | Lê do começo |
| `std::ios::binary` | Não mexe em nenhum byte. Necessário no Windows para arquivos que não são texto |

```cpp diario.cpp
#include <fstream>
#include <print>
#include <sstream>

int main() {
  for (int partida = 1; partida <= 3; ++partida) {
    std::ofstream diario("diario.txt", partida == 1 ? std::ios::trunc : std::ios::app);
    std::println(diario, "partida {} terminada", partida);
  }

  std::ifstream entrada("diario.txt");
  std::ostringstream tudo;
  tudo << entrada.rdbuf();
  std::print("{}", tudo.str());
}
```

```bash
g++ -std=c++23 -Wall -Wextra diario.cpp -o diario && ./diario
```

```text saída
partida 1 terminada
partida 2 terminada
partida 3 terminada
```

`std::ios::trunc` é o "apague antes" escrito por extenso. E `rdbuf()` despeja o arquivo **inteiro** em um texto só, sem laço.

## Ler campos

Com `>>`, cada leitura vai até o próximo espaço. Bom para arquivos de números:

```cpp campos.cpp
#include <fstream>
#include <print>
#include <string>

int main() {
  std::ofstream("inimigos.txt") << "drone 10 4.5\nchefe 500 20\naspirador trinta 1.5\n";

  std::ifstream entrada("inimigos.txt");
  std::string nome;
  int vida;
  double x;
  while (entrada >> nome >> vida >> x) std::println("{} vida {} em {}", nome, vida, x);

  if (!entrada.eof()) std::println("parei antes do fim, perto de \"{}\"", nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra campos.cpp -o campos && ./campos
```

```text saída
drone vida 10 em 4.5
chefe vida 500 em 20
parei antes do fim, perto de "aspirador"
```

"trinta" não é número, e a leitura parou ali. A pergunta `eof()` ("chegou ao fim?") **depois** do laço separa o fim normal do arquivo com defeito. Para mensagens melhores, leia linha por linha e converta com [from_chars](/conceitos/converter-entre-texto-e-numero-em-cpp).

## Bytes crus

Texto é legível e ocupa mais. Para guardar mil posições, grave os bytes:

```cpp bytes.cpp
#include <cstdint>
#include <fstream>
#include <print>
#include <vector>

struct Ponto { float x, y; };

int main() {
  std::vector<Ponto> rastro{{1, 2}, {3, 4}, {5, 6}};
  {
    std::ofstream saida("rastro.dat", std::ios::binary);
    std::uint32_t quantos = static_cast<std::uint32_t>(rastro.size());
    saida.write(reinterpret_cast<const char*>(&quantos), sizeof(quantos));
    saida.write(reinterpret_cast<const char*>(rastro.data()), quantos * sizeof(Ponto));
    if (!saida.flush()) std::println("o disco recusou");
  }

  std::ifstream entrada("rastro.dat", std::ios::binary);
  std::uint32_t quantos = 0;
  entrada.read(reinterpret_cast<char*>(&quantos), sizeof(quantos));
  if (!entrada || quantos > 1000) return 1;
  std::vector<Ponto> lido(quantos);
  entrada.read(reinterpret_cast<char*>(lido.data()), quantos * sizeof(Ponto));
  std::println("{} pontos, o último em ({}, {})", lido.size(), lido.back().x, lido.back().y);
}
```

```bash
g++ -std=c++23 -Wall -Wextra bytes.cpp -o bytes && ./bytes
```

```text saída
3 pontos, o último em (5, 6)
```

Primeiro a quantidade, depois os dados. O `quantos > 1000` recusa números absurdos: um arquivo estragado não pode mandar o programa reservar a memória toda. Só grave assim tipos sem ponteiros por dentro; a pergunta que confere isso está em [type traits](/conceitos/type-traits-em-cpp).

> [!nao] Jogos de verdade
>
> Para configurações e fases, formatos prontos, como JSON, poupam trabalho e servem a outras ferramentas. Para o jogo salvo, grave também um número de **versão** no começo: um dia o formato vai mudar.

> [!atencao] Gravou mesmo?
>
> A gravação passa por uma área de espera, e o erro de disco cheio aparece só no fim. Chame `flush()` ou `close()` e confira o arquivo depois. E nunca grave por cima do único jogo salvo: use outro nome e renomeie, como em [Placar de recordes](/conceitos/pratica-placar-de-recordes-em-arquivo-em-cpp).
