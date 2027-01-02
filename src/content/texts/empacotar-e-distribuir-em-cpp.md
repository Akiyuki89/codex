> [!definicao]
>
> **Empacotar** é reunir tudo de que o jogo precisa para rodar fora da sua máquina: o executável, as bibliotecas, as imagens, os sons e as licenças. **Distribuir** é fazer esse pacote chegar às pessoas, por uma loja ou por um arquivo para baixar.

> [!analogia] O lanche para viagem
>
> No balcão, o freguês tem prato, garfo e guardanapo à mão. **Para viagem** é outra conversa: se não for garfo na sacola, ele vai abrir a marmita no ônibus e comer com a mão. Quem monta a sacola precisa pensar em **tudo o que não existe lá**.

```animacao
lanche-para-viagem-cpp
```

## De quem o jogo depende?

```cpp main.cpp
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>

int main(int, char** argv) {
  const auto pasta = std::filesystem::weakly_canonical(argv[0]).parent_path();
  std::ifstream arquivo(pasta / "fases" / "cozinha.txt");
  std::string linha;
  if (!std::getline(arquivo, linha)) { std::cerr << "faltou a pasta fases\n"; return 1; }
  std::cout << "Faísca 1.0: " << linha << "\n";
}
```

Compile e pergunte ao sistema:

```bash
g++ -std=c++23 -O2 main.cpp -o faisca
ldd ./faisca
```

```text saída
	linux-vdso.so.1
	libstdc++.so.6 => /usr/lib/x86_64-linux-gnu/libstdc++.so.6
	libgcc_s.so.1 => /usr/lib/x86_64-linux-gnu/libgcc_s.so.1
	libc.so.6 => /usr/lib/x86_64-linux-gnu/libc.so.6
	libm.so.6 => /usr/lib/x86_64-linux-gnu/libm.so.6
	/lib64/ld-linux-x86-64.so.2
```

A `libstdc++.so.6` é a biblioteca padrão do C++, e a versão dela na casa do jogador pode ser **mais velha** que a sua. Duas opções deixam as partes do C++ dentro do executável:

```bash
g++ -std=c++23 -O2 -static-libstdc++ -static-libgcc main.cpp -o faisca
ldd ./faisca
```

```text saída
	linux-vdso.so.1
	libc.so.6 => /usr/lib/x86_64-linux-gnu/libc.so.6
	/lib64/ld-linux-x86-64.so.2
```

Sobrou a `libc`, a base do próprio Linux. Um programa feito em um Linux novo pode não abrir em um antigo por causa dela. O remédio é montar em um sistema **mais antigo** que o dos jogadores, ou no Steam Linux Runtime.

| Sistema | Ver as dependências | O que costuma faltar |
| --- | --- | --- |
| Linux | `ldd jogo` | `libstdc++` ou `libc` mais nova |
| Windows | `dumpbin /dependents jogo.exe` | O *Visual C++ Redistributable* (`VCRUNTIME140.dll`) |
| macOS | `otool -L jogo` | Uma `.dylib` da sua pasta do Homebrew |

No Windows há duas saídas: incluir o instalador do *Redistributable*, que a Steam também oferece pronto, ou ligar essa biblioteca estaticamente com `/MT`.

## A receita da sacola

As regras `install` dizem o que vai. O **CPack**, que vem com o CMake, fecha o pacote:

```cmake CMakeLists.txt
cmake_minimum_required(VERSION 3.28)
project(faisca VERSION 1.0.0 LANGUAGES CXX)

add_executable(faisca main.cpp)
target_compile_features(faisca PRIVATE cxx_std_23)
target_link_options(faisca PRIVATE $<$<CXX_COMPILER_ID:GNU>:-static-libstdc++ -static-libgcc>)

install(TARGETS faisca RUNTIME DESTINATION .)
install(DIRECTORY fases DESTINATION .)
install(FILES LICENCAS.txt DESTINATION .)

set(CPACK_PACKAGE_VENDOR "Oficina do Tião")
set(CPACK_STRIP_FILES ON)
set(CPACK_GENERATOR TGZ)
if(WIN32)
  set(CPACK_GENERATOR ZIP)
endif()
include(CPack)
```

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
cpack --config build/CPackConfig.cmake
tar tzf faisca-1.0.0-Linux.tar.gz
```

```text saída
faisca-1.0.0-Linux/faisca
faisca-1.0.0-Linux/LICENCAS.txt
faisca-1.0.0-Linux/fases/
faisca-1.0.0-Linux/fases/cozinha.txt
```

Nome, versão e sistema foram parar no nome do arquivo sozinhos. Nada de `main.cpp` nem de `.o`.

## A prova da sacola

Abra em **outra** pasta, com a original fora do alcance:

```bash
mkdir teste && tar xzf faisca-1.0.0-Linux.tar.gz -C teste
cd / && "$OLDPWD/teste/faisca-1.0.0-Linux/faisca"
```

```text saída
Faísca 1.0: ..*..*.
```

Chamar a partir de `/` prova que o jogo acha a pasta `fases` pelo lugar **dele**, e não por sorte. Esse cuidado está em [Caminhos e pastas do usuário](/conceitos/caminhos-pastas-do-usuario-e-idiomas). Ainda falta a prova maior: um computador ou uma máquina virtual sem ferramentas de programador.

## Os formatos

| Sistema | Formato | Como |
| --- | --- | --- |
| Windows | `.zip` ou instalador | CPack com `ZIP`, `NSIS` ou `WIX` |
| macOS | `.app` dentro de um `.dmg` | CPack com `DragNDrop` |
| Linux | `.tar.gz`, `.deb`, AppImage, Flatpak | CPack para os dois primeiros |
| Steam | Uma pasta | A ferramenta dela, o SteamPipe |
| itch.io | `.zip` | O programa `butler` envia só o que mudou |

Para quem vai vender pela Steam, nada de instalador. Ela copia a **pasta**, e o CPack serve para prepará-la.

## Assinatura

A assinatura digital prova quem fez o programa e que ninguém mexeu nele. Sem ela:

- no Windows, o SmartScreen mostra um aviso azul que assusta muita gente;
- no macOS, o jogo baixado do navegador pode ser barrado até a pessoa liberar nos ajustes.

As duas exigem um certificado ou uma conta de desenvolvedor, com custo anual. Nas lojas grandes, parte disso já vem resolvida.

## Antes de fechar

**Lista da sacola**

```fluxo
Release, sem trapaças nem console aberto | O de Debug é lento e mostra segredos
Símbolos guardados fora do pacote | Sem eles, não há como ler um relatório de falha
Licenças das bibliotecas | Um arquivo de texto ou a tela de créditos
Versão visível no menu | A primeira pergunta do suporte é essa
Aberto em um sistema limpo | Pela pessoa que nunca instalou nada
```

> [!atencao] O pacote feito à mão
>
> Na sexta, alguém junta os arquivos na pressa e esquece a fase nova. Na segunda, ninguém sabe o que havia no pacote. Deixe o [servidor](/conceitos/integracao-continua-para-cpp) montar, sempre do mesmo jeito, e guarde cada pacote com o número da versão.
