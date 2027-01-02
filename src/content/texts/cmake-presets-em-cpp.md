> [!definicao]
>
> Um **preset** é uma configuração com nome, guardada no arquivo `CMakePresets.json`. Em vez de repetir uma linha cheia de `-D`, você escreve `cmake --preset debug`. O mesmo nome funciona no terminal, no editor e no servidor de testes.

> [!analogia] Os botões da cafeteira
>
> Café curto: 30 mililitros, água bem quente, moagem fina. Café longo: 120, menos pressão. Ninguém no escritório decorou isso. Alguém ajustou **uma vez** e gravou nos botões. Você aperta "**curto**" e sai sempre igual, seja quem for que aperte.

```animacao
botoes-da-cafeteira-cpp
```

## O problema

Estas duas linhas são de verdade, e ninguém as digita certo duas vezes:

```text sem presets
cmake -S . -B build/debug -G Ninja -DCMAKE_BUILD_TYPE=Debug -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
cmake -S . -B build/asan -G Ninja -DCMAKE_BUILD_TYPE=Debug -DCMAKE_CXX_FLAGS="-fsanitize=address,undefined"
```

## O arquivo

Fica ao lado do `CMakeLists.txt`:

```json CMakePresets.json
{
  "version": 6,
  "configurePresets": [
    {
      "name": "base",
      "hidden": true,
      "generator": "Ninja",
      "binaryDir": "${sourceDir}/build/${presetName}",
      "cacheVariables": { "CMAKE_EXPORT_COMPILE_COMMANDS": true }
    },
    {
      "name": "debug",
      "displayName": "Debug, para o dia a dia",
      "inherits": "base",
      "cacheVariables": { "CMAKE_BUILD_TYPE": "Debug" }
    },
    {
      "name": "asan",
      "displayName": "Debug com vigias de memória",
      "inherits": "debug",
      "cacheVariables": { "CMAKE_CXX_FLAGS": "-fsanitize=address,undefined" }
    },
    {
      "name": "release",
      "displayName": "Versão para entregar",
      "inherits": "base",
      "cacheVariables": { "CMAKE_BUILD_TYPE": "RelWithDebInfo" }
    }
  ],
  "buildPresets": [
    { "name": "debug", "configurePreset": "debug" },
    { "name": "asan", "configurePreset": "asan" },
    { "name": "release", "configurePreset": "release" }
  ],
  "testPresets": [
    { "name": "debug", "configurePreset": "debug", "output": { "outputOnFailure": true } }
  ],
  "workflowPresets": [
    {
      "name": "conferir",
      "steps": [
        { "type": "configure", "name": "debug" },
        { "type": "build", "name": "debug" },
        { "type": "test", "name": "debug" }
      ]
    }
  ]
}
```

| Campo | O que faz |
| --- | --- |
| `hidden` | Não aparece na lista: serve só de base |
| `inherits` | Copia tudo de outro e muda o que você escrever |
| `binaryDir` | Uma pasta para cada preset, pelo nome |
| `cacheVariables` | Os antigos `-D` |
| `CMAKE_EXPORT_COMPILE_COMMANDS` | Gera a lista que o editor e o [clang-tidy](/conceitos/clang-format-e-clang-tidy) leem |

## Usar

```bash
cmake --list-presets
```

```text saída
Available configure presets:

  "debug"   - Debug, para o dia a dia
  "asan"    - Debug com vigias de memória
  "release" - Versão para entregar
```

```bash
cmake --preset debug
cmake --build --preset debug
ctest --preset debug
```

Ou os três de uma vez, com o preset de **workflow**:

```bash
cmake --workflow --preset conferir
```

```text saída
Executing workflow step 1 of 3: configure preset "debug"
Executing workflow step 2 of 3: build preset "debug"
[4/4] Linking CXX executable faisca
Executing workflow step 3 of 3: test preset "debug"
100% tests passed, 0 tests failed out of 1
```

Esse último comando é o que o [servidor de integração](/conceitos/integracao-continua-para-cpp) vai rodar. Quem quer saber se vai passar lá, roda aqui antes.

## Cada sistema com os seus

Um preset pode aparecer só onde faz sentido. Este usa o `cl`, o compilador da Microsoft, e some da lista fora do Windows:

```json
{
  "name": "windows",
  "inherits": "base",
  "cacheVariables": { "CMAKE_CXX_COMPILER": "cl", "CMAKE_BUILD_TYPE": "Debug" },
  "condition": { "type": "equals", "lhs": "${hostSystemName}", "rhs": "Windows" }
}
```

Para [compilação cruzada](/conceitos/compilacao-cruzada-em-jogos), o campo `toolchainFile` guarda o caminho do arquivo que descreve o aparelho.

## O que é só seu

Quer uma pasta diferente, ou um compilador que só você tem? Crie `CMakeUserPresets.json`, no mesmo formato. Ele enxerga os presets da equipe e pode herdar deles. Ponha o nome dele no `.gitignore`.

**Quem manda em quê**

```fluxo
CMakeLists.txt | O que o projeto é, igual para todos
CMakePresets.json | Como a equipe costuma montá-lo
CMakeUserPresets.json | As manias do seu computador
```

O número em `version` diz qual formato do arquivo você usa, e cada formato pede um CMake mínimo. O 6, deste exemplo, trouxe os workflows e precisa do CMake 3.25 ou mais novo.

> [!atencao] Regra do projeto dentro do preset
>
> Se o jogo **precisa** de C++23 para compilar, isso é da receita, em `target_compile_features`. Se estiver só no preset, quem montar sem ele recebe uma chuva de erros. No preset ficam as escolhas: otimizar ou não, com vigias ou sem.
