> [!definicao]
>
> Uma ferramenta de **linha de comando** não tem janela: recebe tudo escrito na chamada, faz e termina. **Processar em lote** é dar a ela muitos arquivos de uma vez. É assim que um servidor converte as texturas de madrugada, sem ninguém para clicar.

> [!analogia] A fornada de pão de queijo
>
> Ninguém assa um pão de queijo por vez. Você enche a **assadeira**, põe no forno e cuida de outra coisa. Se um grudou, os outros continuam bons: você separa aquele e segue. E antes de ligar o forno, olha a assadeira: está tudo no lugar?

```animacao
fornada-de-pao-de-queijo-cpp
```

## O combinado com quem chama

Outro programa vai rodar o seu. Ele não lê frases: olha o **código de saída**, o número que o `main` devolve.

| Parte | O costume |
| --- | --- |
| Código 0 | Deu tudo certo |
| Código 1 | Rodou, e algo falhou |
| Código 2 | Foi chamado do jeito errado |
| Saída comum (`stdout`) | O resultado, que outro programa pode ler |
| Saída de erro (`stderr`) | Queixas e andamento |
| `--ajuda` | Explica o uso e devolve 0 |

## A ferramenta

Ela reduz imagens à metade. O formato é o PPM de texto, que dá para ler no bloco de notas: três palavras de cabeçalho e os números das cores.

```cpp reduz.cpp
#include <algorithm>
#include <atomic>
#include <chrono>
#include <expected>
#include <filesystem>
#include <format>
#include <fstream>
#include <print>
#include <string>
#include <thread>
#include <vector>
namespace fs = std::filesystem;

struct Opcoes { fs::path destino = "pronto"; int tarefas = 4; bool ensaio = false, ajuda = false; std::vector<fs::path> arquivos; };

std::expected<Opcoes, std::string> lerOpcoes(std::vector<std::string> args) {
  Opcoes o;
  for (std::size_t i = 0; i < args.size(); ++i) {
    const std::string& a = args[i];
    auto valor = [&] { return i + 1 < args.size() ? args[++i] : std::string{}; };
    if (a == "--ajuda") o.ajuda = true;
    else if (a == "--ensaio") o.ensaio = true;
    else if (a == "--destino") { if (o.destino = valor(); o.destino.empty()) return std::unexpected("faltou a pasta depois de --destino"); }
    else if (a == "--tarefas") { if (o.tarefas = std::atoi(valor().c_str()); o.tarefas < 1) return std::unexpected("--tarefas pede um número de 1 em diante"); }
    else if (a.starts_with("--")) return std::unexpected("não conheço " + a);
    else if (fs::is_directory(a)) { for (const auto& e : fs::directory_iterator(a)) if (e.path().extension() == ".ppm") o.arquivos.push_back(e.path()); }
    else o.arquivos.push_back(a);
  }
  std::ranges::sort(o.arquivos);                                // a mesma ordem sempre
  if (o.arquivos.empty() && !o.ajuda) return std::unexpected("nenhum arquivo para tratar");
  return o;
}

std::expected<std::string, std::string> reduzir(const fs::path& de, const fs::path& para) {
  std::ifstream e(de);
  std::string tipo;
  int l = 0, a = 0, teto = 0;
  if (!e) return std::unexpected("não consegui abrir");
  if (!(e >> tipo >> l >> a >> teto) || tipo != "P3") return std::unexpected("não é um PPM de texto (P3)");
  if (l < 2 || a < 2 || l > 8192 || a > 8192) return std::unexpected(std::format("tamanho {}x{} fora do aceito", l, a));
  std::vector<int> p(std::size_t(l) * std::size_t(a) * 3);
  for (int& v : p) if (!(e >> v)) return std::unexpected("o arquivo acaba antes da hora");
  fs::path parcial = para;
  parcial += ".parcial";                                        // só ganha o nome final se terminar
  {
    std::ofstream s(parcial);
    s << "P3\n" << l / 2 << ' ' << a / 2 << '\n' << teto << '\n';
    for (int y = 0; y < a / 2; ++y)
      for (int x = 0; x < l / 2; ++x)
        for (int c = 0; c < 3; ++c) {
          auto em = [&](int i, int j) { return p[std::size_t((y * 2 + j) * l + x * 2 + i) * 3 + std::size_t(c)]; };
          s << (em(0, 0) + em(1, 0) + em(0, 1) + em(1, 1)) / 4 << ' ';
        }
    if (!s.flush()) return std::unexpected("não consegui gravar; o disco encheu?");
  }
  fs::rename(parcial, para);
  return std::format("{}x{} -> {}x{}", l, a, l / 2, a / 2);
}

int main(int argc, char** argv) {
  auto o = lerOpcoes({argv + 1, argv + argc});
  if (!o) { std::println(stderr, "{}\nveja: reduz --ajuda", o.error()); return 2; }
  if (o->ajuda) { std::println("uso: reduz [--destino PASTA] [--tarefas N] [--ensaio] ARQUIVO_OU_PASTA..."); return 0; }
  if (o->ensaio) { for (const auto& a : o->arquivos) std::println("faria {} -> {}", a.string(), (o->destino / a.filename()).string()); return 0; }

  fs::create_directories(o->destino);
  std::vector<std::expected<std::string, std::string>> respostas(o->arquivos.size());
  std::atomic<std::size_t> proximo = 0;
  {
    std::vector<std::jthread> equipe;
    for (int t = 0; t < o->tarefas; ++t)
      equipe.emplace_back([&] {                                 // cada um pega o próximo da fila
        for (std::size_t i; (i = proximo++) < respostas.size();) respostas[i] = reduzir(o->arquivos[i], o->destino / o->arquivos[i].filename());
      });
  }                                                             // aqui todos terminaram
  int ruins = 0;
  for (std::size_t i = 0; i < respostas.size(); ++i) {
    if (respostas[i]) std::println("ok   {}: {}", o->arquivos[i].filename().string(), *respostas[i]);
    else { ++ruins; std::println(stderr, "ERRO {}: {}", o->arquivos[i].filename().string(), respostas[i].error()); }
  }
  std::println("{} prontos, {} com erro", respostas.size() - std::size_t(ruins), ruins);
  return ruins ? 1 : 0;
}
```

Cada tarefa escreve só na **sua** casa de `respostas`, e o relatório sai depois, em ordem. Por isso não há cadeado, nem linhas embaralhadas na tela.

```bash
g++ -std=c++23 -O2 -Wall -Wextra reduz.cpp -o reduz
./reduz --ensaio arte
./reduz arte 2>&1; echo "código: $?"
./reduz --tarefa 8 arte; echo "código: $?"
cat pronto/bandeira.ppm; echo; ls pronto
```

```text saída
faria arte/bandeira.ppm -> pronto/bandeira.ppm
faria arte/cortada.ppm -> pronto/cortada.ppm
faria arte/gato.ppm -> pronto/gato.ppm
faria arte/xadrez.ppm -> pronto/xadrez.ppm
ERRO cortada.ppm: o arquivo acaba antes da hora
ERRO gato.ppm: não é um PPM de texto (P3)
ok   bandeira.ppm: 4x2 -> 2x1
ok   xadrez.ppm: 2x2 -> 1x1
2 prontos, 2 com erro
código: 1
não conheço --tarefa
veja: reduz --ajuda
código: 2
P3
2 1
255
255 0 0 0 0 255 
bandeira.ppm
xadrez.ppm
```

O arquivo ruim não impediu os bons, e o código 1 avisa o servidor. Na pasta `pronto` não há meio arquivo: o que falhou não deixou nada.

As queixas saíram antes dos acertos porque a saída de erro não espera: ela é escrita na hora.

O `--tarefa`, sem o "s", foi recusado. Ignorar uma opção desconhecida é cruel: a pessoa acha que ela valeu.

## Ganhar tempo sem errar

- **Dividir** só ajuda se a conta for demorada. Com arquivos pequenos, quem manda é o disco.
- **Pular o que não mudou** rende mais que qualquer divisão: veja [Dependências e cache de assets](/conceitos/dependencias-e-cache-de-assets).
- **Memória:** oito imagens enormes abertas juntas enchem o computador. Por isso `--tarefas` existe.

## Editores sem janela

Se o editor e a ferramenta dividem o código, o próprio editor pode trabalhar no escuro. Unity tem `-batchmode`, Godot tem `--headless`, e a Unreal roda *commandlets*. Separe cedo o que **faz** do que **mostra**, e o seu também terá.

> [!atencao] Gravar por cima do original
>
> Uma ferramenta em lote com um erro estraga mil arquivos em dois segundos. Escreva sempre em outra pasta, tenha o `--ensaio`, e rode primeiro com três arquivos.
