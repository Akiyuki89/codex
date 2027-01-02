> [!definicao]
>
> **`std::filesystem`** mexe com **nomes, pastas e arquivos**: criar, listar, copiar, renomear, apagar. O conteúdo continua por conta do [fstream](/conceitos/ler-e-gravar-arquivos-com-fstream-em-cpp). O tipo principal é o **`path`**, um caminho.

> [!analogia] O endereço não é a casa
>
> "Rua das Flores, 20" pode ser escrito em um envelope sem que haja casa nenhuma no número 20. Dá para trocar o número, descobrir o bairro, copiar o endereço. Tudo isso no **papel**. Para saber se há uma casa, alguém precisa **ir até lá**. E entre olhar hoje e voltar amanhã, a casa pode ter sido demolida.

```animacao
endereco-nao-e-casa-cpp
```

## O papel

```cpp caminho.cpp
#include <filesystem>
#include <print>

namespace fs = std::filesystem;

int main() {
  fs::path p = fs::path("dados") / "fases" / "porao.mapa.txt";

  std::println("{}", p.generic_string());
  std::println("nome:      {}", p.filename().string());
  std::println("sem final: {}", p.stem().string());
  std::println("final:     {}", p.extension().string());
  std::println("pasta:     {}", p.parent_path().generic_string());

  p.replace_extension(".bak");
  std::println("{}", p.filename().string());
  std::println("existe? {}", fs::exists(p));
}
```

```bash
g++ -std=c++23 -Wall -Wextra caminho.cpp -o caminho && ./caminho
```

```text saída
dados/fases/porao.mapa.txt
nome:      porao.mapa.txt
sem final: porao.mapa
final:     .txt
pasta:     dados/fases
porao.mapa.bak
existe? false
```

- A barra `/` entre caminhos é um [operador](/conceitos/sobrecarga-de-operadores-em-cpp): junta com o separador certo de cada sistema.
- Nada disso tocou o disco, menos a última linha.
- `generic_string()` mostra com `/` em qualquer sistema. `namespace fs = ...` é um apelido para digitar menos.

## Ir até lá

```cpp pasta.cpp
#include <algorithm>
#include <filesystem>
#include <fstream>
#include <print>
#include <vector>

namespace fs = std::filesystem;

int main() {
  fs::path pasta = "fases";
  fs::create_directories(pasta / "extras");
  std::ofstream(pasta / "porao.txt") << "#F.B#\n";
  std::ofstream(pasta / "sotao.txt") << "#F....B#\n";
  std::ofstream(pasta / "notas.md") << "lembrar do chefe\n";

  std::vector<fs::path> mapas;
  for (const auto& item : fs::directory_iterator(pasta)) {
    if (item.is_regular_file() && item.path().extension() == ".txt") mapas.push_back(item.path());
  }
  std::ranges::sort(mapas);
  for (const auto& m : mapas) std::println("{} ({} bytes)", m.stem().string(), fs::file_size(m));

  fs::copy_file(pasta / "porao.txt", pasta / "extras" / "copia.txt",
                fs::copy_options::overwrite_existing);
  std::println("apagados: {}", fs::remove_all(pasta));
}
```

```bash
g++ -std=c++23 -Wall -Wextra pasta.cpp -o pasta && ./pasta
```

```text saída
porao (6 bytes)
sotao (9 bytes)
apagados: 6
```

O jogo descobre sozinho as fases que existem: quem quiser criar uma nova joga um `.txt` na pasta. A lista vem em ordem **qualquer**, e por isso o `sort`.

Os seis apagados foram quatro arquivos e duas pastas. Para entrar também nas pastas de dentro, existe `fs::recursive_directory_iterator`.

## Quando dá errado

```cpp erros.cpp
#include <filesystem>
#include <print>
#include <system_error>

namespace fs = std::filesystem;

int main() {
  try {
    std::println("{}", fs::file_size("nao_existe.txt"));
  } catch (const fs::filesystem_error& e) {
    std::println("exceção: {}", e.what());
  }

  std::error_code erro;
  auto tamanho = fs::file_size("nao_existe.txt", erro);
  if (erro) std::println("sem exceção: {}", erro.message());
  else std::println("{}", tamanho);
}
```

```bash
g++ -std=c++23 -Wall -Wextra erros.cpp -o erros && ./erros
```

```text saída
exceção: filesystem error: cannot get file size: No such file or directory [nao_existe.txt]
sem exceção: No such file or directory
```

Quase toda função tem as duas versões. Com um `std::error_code` no fim, o erro volta como valor. As mensagens vêm do sistema, no idioma dele.

## As mais usadas

| Função | Faz |
| --- | --- |
| `exists`, `is_directory`, `file_size` | Perguntas |
| `create_directories` | Cria a pasta e as que faltam no caminho |
| `copy_file`, `rename`, `remove`, `remove_all` | Mexe de verdade |
| `directory_iterator` | Lista uma pasta |
| `last_write_time` | Quando mudou. Serve para recarregar arquivos com o jogo aberto |
| `current_path` | De onde o programa foi chamado |
| `temp_directory_path` | Um lugar para rascunhos |

## Onde guardar as coisas do jogo

| O quê | Lugar |
| --- | --- |
| Imagens, sons, fases que vêm com o jogo | Uma pasta ao lado do programa |
| Jogo salvo e configurações | A pasta de dados da pessoa, que muda em cada sistema |
| Rascunhos | `temp_directory_path()` |

Não grave ao lado do programa: em muitos sistemas aquela pasta é só de leitura. A biblioteca padrão não diz qual é a pasta de dados da pessoa. A SDL tem uma função para isso, `SDL_GetPrefPath`.

> [!nao] Trocar um arquivo de uma vez
>
> No mesmo disco, `fs::rename("salvo.tmp", "salvo.dat")` troca o antigo pelo novo em um passo só: ou vale um, ou vale o outro, nunca a metade. É a base de um jogo salvo que não se estraga.

> [!atencao] Nomes que vêm de fora
>
> Se o nome do arquivo foi digitado por alguém ou veio pela internet, `../../segredo.txt` pode sair da pasta do jogo. Aceite só letras, números e hífen, e recuse o resto. E cuidado com `remove_all`: ele apaga tudo o que houver dentro, sem perguntar.
