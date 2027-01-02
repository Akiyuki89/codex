> [!definicao]
>
> O **compilador** é o programa que transforma o seu texto em C++ em um programa que roda. Ele não vem pronto na maioria dos computadores: você instala uma vez e usa para sempre. Os três mais usados são o **GCC**, o **Clang** e o **MSVC**.

> [!analogia] Três marcas de serra
>
> Seu Tião precisa de uma serra. Na loja há **três marcas**. Todas cortam a mesma madeira, seguindo o mesmo risco a lápis. Muda o botão de ligar, o barulho e o jeito de reclamar quando a madeira está torta. Escolha a que combina com a sua bancada e comece a cortar.

```animacao
tres-marcas-de-serra-cpp
```

## Qual é qual

| Compilador | Comando | Onde é comum |
| --- | --- | --- |
| GCC | `g++` | Linux, e Windows por meio do MSYS2 |
| Clang | `clang++` | macOS, Android e vários consoles |
| MSVC | `cl` | Windows, junto com o Visual Studio |

Os exemplos desta trilha foram rodados com o **GCC 15**. Nos outros dois, o programa é o mesmo; só muda o comando.

## No Linux

Em Ubuntu, Debian e parentes, abra o terminal e digite:

```bash
sudo apt update
sudo apt install build-essential gdb
```

O pacote `build-essential` traz o compilador e as ferramentas que andam com ele. O `gdb` é o **depurador**, que deixa o programa rodar passo a passo. No Fedora, o comando é `sudo dnf install gcc-c++ gdb`.

## No Windows

Há dois caminhos. Os passos seguem a documentação da Microsoft e são para fazer na sua máquina.

**Caminho 1: Visual Studio.** Baixe o Visual Studio Community, grátis para estudo. Durante a instalação, marque a carga de trabalho **Desenvolvimento para desktop com C++**. Ela traz o MSVC e o editor juntos.

**Caminho 2: GCC pelo MSYS2.** É o que deixa os comandos iguais aos desta trilha:

1. Instale o MSYS2, na pasta sugerida (`C:\msys64`).
2. No terminal que ele abre, digite o comando abaixo.
3. Acrescente `C:\msys64\ucrt64\bin` à variável `Path` do Windows.
4. Feche e abra o terminal.

```text no terminal do MSYS2
pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain
```

O **Path** é a lista de pastas onde o Windows procura programas. Sem o passo 3, o compilador está no computador e o terminal diz que não conhece.

## No macOS

```text no terminal do Mac
xcode-select --install
```

Isso instala o Clang da Apple. No Mac, o comando `g++` também existe, mas é um apelido para o mesmo Clang.

## Conferir se deu certo

Peça a versão:

```bash
g++ --version | head -1
```

```text saída
g++ (Ubuntu 15.2.0-16ubuntu1) 15.2.0
```

O número no fim é a versão. Com a 15 ou maior, tudo o que esta trilha mostra como padrão funciona. A 14 já tem o `#include <print>`, mas ainda não mostra uma lista inteira com `{}`.

## Pedir o C++23

Cada compilador tem o seu jeito de receber a edição da linguagem:

| Compilador | Opção |
| --- | --- |
| GCC e Clang | `-std=c++23` |
| MSVC novo, a partir da versão 14.52 | `/std:c++23` |
| MSVC um pouco mais antigo | `/std:c++23preview` ou `/std:c++latest` |

Sem a opção, cada um usa a edição que vem de fábrica, e ela muda: no GCC 15 é o C++17, no GCC 16 passou a ser o C++20. Por isso, **escreva sempre a edição** no comando.

## Quando o terminal não acha o compilador

```ramos
O que apareceu?
"comando não encontrado", no Linux -> O pacote não foi instalado
"g++ não é reconhecido", no Windows -> Falta a pasta no Path, ou o terminal é antigo
"cl não é reconhecido" -> Abra o "Developer Command Prompt" do Visual Studio
Apareceu a versão -> Está pronto
```

> [!nao] E se eu não quiser instalar nada agora?
>
> O site Compiler Explorer (godbolt.org) compila e roda C++ no navegador, com os três compiladores lado a lado. É ótimo para testar um trecho. Para fazer jogos, você vai precisar do compilador na sua máquina.

> [!atencao] Cuidado com instalador velho
>
> Muitos tutoriais mandam baixar o Dev-C++ ou um "MinGW" de um site qualquer. Várias dessas versões têm mais de dez anos e não conhecem C++20, quanto mais C++23. Se a versão do GCC for menor que 14, troque antes de estudar.
