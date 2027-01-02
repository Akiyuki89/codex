> [!definicao]
>
> O **editor** é o programa onde você escreve o código. Um editor que já vem com compilador, depurador e botões para rodar costuma ser chamado de **IDE**, sigla em inglês para ambiente de desenvolvimento integrado.

> [!analogia] A prancheta de desenho
>
> O projeto de um carrinho pode ser riscado em um guardanapo. Mas na **prancheta**, com luz boa, régua presa e lupa, o risco sai reto e o erro aparece logo. A prancheta **não corta a madeira**: quem corta é a serra. O editor é a prancheta, e o compilador é a serra.

```animacao
prancheta-de-desenho-cpp
```

## O que um bom editor faz

- **Pinta o código** com cores: palavras da linguagem de uma cor, textos de outra.
- **Completa** o que você começou a digitar.
- **Sublinha o erro** antes de compilar.
- **Leva você** até onde uma função foi escrita.
- **Roda passo a passo**, mostrando o valor de cada variável. Isso se chama depurar.

## As três opções

| | VS Code | Visual Studio | CLion |
| --- | --- | --- | --- |
| Sistemas | Windows, Linux e macOS | Windows | Windows, Linux e macOS |
| Vem com compilador? | Não | Sim, o MSVC | No Windows, traz um GCC; nos outros, usa o do sistema |
| Preço | Grátis | Community grátis para estudo e equipes pequenas | Grátis para uso não comercial |
| Peso | Leve | Pesado | Médio para pesado |
| Combina com | Quem quer um editor para tudo | Unreal e jogos no Windows | Projetos com CMake |

Não confunda os dois primeiros. Têm quase o mesmo nome e são programas diferentes.

## Preparar o VS Code

Passos para fazer na sua máquina, conforme a documentação do editor:

1. Instale o VS Code e abra a aba de extensões.
2. Instale a extensão **C/C++**, da Microsoft.
3. Abra uma **pasta**, e não um arquivo solto: menu Arquivo, Abrir Pasta.
4. Crie `ola.cpp` e escreva o programa.
5. Abra o terminal do próprio editor, no menu Terminal, e compile por ali.

O editor precisa saber que você usa C++23, ou vai sublinhar de vermelho coisas certas. Crie a pasta `.vscode` e, dentro dela, este arquivo:

```json .vscode/settings.json
{
  "C_Cpp.default.cppStandard": "c++23",
  "editor.formatOnSave": true,
  "files.insertFinalNewline": true
}
```

A segunda linha arruma os espaços sozinha a cada vez que você salva.

## O terminal continua sendo seu amigo

O botão de rodar de cada editor esconde o comando. Quando ele falha, quem conhece o comando entende a mensagem; quem só conhece o botão fica parado. Por isso esta trilha mostra sempre as duas linhas:

```text o que o botão faz por trás
g++ -std=c++23 -Wall -Wextra ola.cpp -o ola
./ola
```

## Decidir em um minuto

```ramos
Qual é o seu caso?
Uso Windows e quero chegar à Unreal -> Visual Studio
Uso Linux ou macOS -> VS Code ou CLion
Meu computador é modesto -> VS Code
Já programo com outro editor e gosto dele -> Continue nele e instale o suporte a C++
```

Trocar depois não custa nada: o arquivo `.cpp` é texto comum e abre em todos.

> [!nao] Editor de outra pessoa
>
> Vim, Emacs, Zed, Sublime Text e outros também servem. O que dá inteligência a muitos deles é um programa chamado **clangd**, que lê o seu código e responde às perguntas do editor.

> [!atencao] Sublinhado vermelho não é erro de compilação
>
> O editor tenta adivinhar enquanto você digita e às vezes se engana, principalmente quando não sabe a edição da linguagem. Quem dá a palavra final é o compilador. Se ele aceitou, o código está certo.
