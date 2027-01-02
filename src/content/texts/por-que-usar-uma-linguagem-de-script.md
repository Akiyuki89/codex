> [!definicao]
>
> Uma **linguagem de script** é lida e executada **por outro programa**, sem passar pelo compilador do C++. No jogo, o **motor** em C++ desenha, calcula física e toca som. O **script** diz as regras: o que esta porta faz, quando o chefe muda de ataque.

> [!analogia] O robô das cartelas
>
> O robô de brinquedo tem uma fenda na barriga. Você põe uma cartela com "ande, vire, apite", e ele obedece. Para mudar o passeio, troca a **cartela**. Ninguém pega a chave de fenda nem abre o robô. Só que ele só sabe fazer o que os motores dele já fazem: a cartela escolhe, não inventa uma asa.

```animacao
robo-de-cartelas-cpp
```

## O problema

Uma porta abre com três baterias. A pessoa que desenha as fases quer testar com duas, depois com cinco, depois com "duas verdes ou uma azul". Em C++, cada ideia pede alterar, compilar, abrir o jogo e andar até a porta. E pede alguém que saiba C++.

## A mesma regra, fora do programa

A **Lua** é a linguagem de script mais comum em jogos. Se ainda não a viu, comece por [O que é Lua](/conceitos/o-que-e-lua). A regra fica em um arquivo de texto:

```lua porta.lua
function abre(verdes, azuis)
  return verdes >= 3
end
```

O jogo lê o arquivo e faz a pergunta. Os detalhes desta ligação estão em [Embutir Lua com sol2](/conceitos/embutir-lua-com-sol2); por ora, olhe a forma:

```cpp jogo.cpp
#include <print>
#include <sol/sol.hpp>

int main() {
  sol::state lua;                                   // um interpretador dentro do jogo
  lua.script_file("porta.lua");
  for (auto [verdes, azuis] : {std::pair{2, 0}, {3, 0}, {0, 1}}) {
    bool abriu = lua["abre"](verdes, azuis);        // C++ pergunta, o script responde
    std::println("{} verdes e {} azuis: {}", verdes, azuis, abriu ? "abre" : "fechada");
  }
}
```

```bash
g++ -std=c++23 jogo.cpp -o jogo -llua -ldl
./jogo
```

```text saída
2 verdes e 0 azuis: fechada
3 verdes e 0 azuis: abre
0 verdes e 1 azuis: fechada
```

Agora a ideia nova. Só o arquivo de texto muda, e o programa é o mesmo:

```bash
cat > porta.lua <<'FIM'
function abre(verdes, azuis)
  return verdes >= 2 or azuis >= 1
end
FIM
./jogo
```

```text saída
2 verdes e 0 azuis: abre
3 verdes e 0 azuis: abre
0 verdes e 1 azuis: abre
```

Não houve `g++` desta vez. Com o jogo vigiando o arquivo, nem fechar é preciso: é o assunto de [Recarregar scripts em execução](/conceitos/recarregar-scripts-em-execucao).

## Quem faz o quê

| Em C++ | No script |
| --- | --- |
| Desenhar, física, som, rede | Missões, diálogos, portas, chefes |
| Contas para dez mil inimigos | A decisão de um inimigo especial |
| O que muda uma vez por mês | O que muda dez vezes por dia |
| Erro derruba o jogo | Erro vira mensagem, e o jogo segue |

A última linha pesa bastante. Um índice errado em C++ é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Em Lua, é uma mensagem com o nome do arquivo e a linha.

## O preço

- **Velocidade.** Um script interpretado costuma ser dezenas de vezes mais lento que C++ em conta pura. Por isso ele decide, e o C++ executa.
- **Erro tarde.** O compilador avisa antes de rodar. O script só reclama quando aquela linha é executada.
- **Duas linguagens.** É preciso uma ponte entre as duas, e alguém cuida dela.
- **Depurar fica mais difícil.** O erro pode estar de um lado e aparecer do outro.

## Dado, script ou C++?

```ramos
Onde deve morar esta regra?
É um número, um texto ou uma lista -> Arquivo de dados, como JSON
Tem "se", "enquanto" ou uma sequência de acontecimentos -> Script
Roda milhares de vezes por quadro -> C++
Outras pessoas vão criar conteúdo para o seu jogo -> Script, com cercado
```

Muitos jogos param no primeiro galho e vivem bem, com [balanceamento guiado por dados](/conceitos/balanceamento-guiado-por-dados). O sinal de que passou da hora é quando o JSON começa a ganhar campos como `"se"`, `"senao"` e `"condicao2"`. Ali você já está inventando uma linguagem, e uma pronta sai mais barata.

> [!nao] Quem usa
>
> World of Warcraft usa Lua na interface, Roblox criou a própria versão, a Luau, e a Unity usa C# nesse papel. Há uma lista maior em [Onde se usa Lua](/conceitos/onde-se-usa-lua).

> [!atencao] Script não é lixeira
>
> Regras de toda parte em duzentos arquivos sem dono viram um segundo jogo, sem compilador para ajudar. Trate o script como código: pastas, nomes, revisão e teste.
