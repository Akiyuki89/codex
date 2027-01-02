> [!definicao]
>
> Um **comentário** é um pedaço do arquivo que o compilador pula. Ele existe para quem vai ler o código depois, o que quase sempre é você, daqui a três meses. **Estilo** é o conjunto de combinados sobre nomes, espaços e chaves.

> [!analogia] A etiqueta no pote
>
> Na prateleira há um pote de parafusos com a etiqueta **"parafusos"**. Dá para ver que são parafusos, então a etiqueta não ajuda. O pote do lado diz: **"Não usar em rodas: entortam com o peso"**. Essa etiqueta salva um brinquedo. Comentário bom conta o que **não dá para ver olhando**.

```animacao
etiqueta-no-pote-cpp
```

## Os dois jeitos de comentar

```cpp pulo.cpp
#include <print>

int main() {
  // Daqui até o fim da linha é comentário.
  int pulos = 2;  // também vale depois do código

  /* Este pode ocupar
     várias linhas. */
  std::println("A Faísca pode pular {} vezes.", pulos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra pulo.cpp -o pulo && ./pulo
```

```text saída
A Faísca pode pular 2 vezes.
```

O `/* */` não pode ser posto dentro de outro `/* */`. No dia a dia, use `//`.

## Comentário que atrapalha e comentário que ajuda

| Escrito assim | Problema, ou por que é bom |
| --- | --- |
| `vida = vida - 1; // tira 1 da vida` | Repete o código. Quando o código mudar, o comentário vira mentira |
| `// 6 quadros: com menos, quem joga reclama que o pulo falha` | Explica de onde veio o número |
| `// arruma o bug` | Qual? Quando? |
| `// O som vem antes: o arquivo demora a abrir` | Impede alguém de trocar a ordem |

Código velho "guardado" em comentário também atrapalha. Apague: o [Git](/conceitos/o-que-e-git) lembra dele.

## O nome certo vale mais

```cpp nomes.cpp
#include <print>

int main() {
  int x = 90;
  int y = x / 60;
  std::println("{}", y);

  int quadros = 90;
  int quadrosPorSegundo = 60;
  int segundosInteiros = quadros / quadrosPorSegundo;
  std::println("{}", segundosInteiros);
}
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
1
1
```

As duas metades fazem a mesma conta. Só a segunda se explica.

Regras da linguagem para nomes: letras, números e `_`, sem espaço, sem começar por número. `Vida` e `vida` são nomes **diferentes**. Evite começar com `_`, porque parte desses nomes é reservada ao compilador.

## Os combinados desta trilha

| O quê | Como | Exemplo |
| --- | --- | --- |
| Variáveis e funções | Minúscula, e maiúscula a cada palavra nova | `velocidadeMaxima`, `atualizar()` |
| Tipos que você cria | Começam com maiúscula | `Robo`, `Inimigo` |
| Recuo | Dois espaços dentro de cada `{ }` | |

Outros projetos usam `velocidade_maxima`, com sublinhado, como a própria biblioteca padrão. Nenhum é o certo. O errado é **misturar** no mesmo projeto.

## Deixe a máquina arrumar

O **clang-format** lê o código e ajeita espaços, recuos e quebras de linha. Este arquivo está correto e horrível:

```cpp feio.cpp
#include <print>
int main(){int vida=3;
      if(vida>0){std::println("Viva");}
  else{
std::println("Fim");}}
```

```bash
clang-format --style=Google feio.cpp
```

```text saída
#include <print>
int main() {
  int vida = 3;
  if (vida > 0) {
    std::println("Viva");
  } else {
    std::println("Fim");
  }
}
```

O programa não muda: só a aparência. No VS Code ele já vem na extensão de C/C++. Para toda a equipe usar o mesmo estilo, ponha um arquivo `.clang-format` na pasta do projeto.

> [!nao] Comentários de documentação
>
> Você vai encontrar `///` ou `/** */` antes de funções. São comentários que uma ferramenta, como o Doxygen, lê para montar páginas de ajuda. Para o compilador continuam sendo comentários comuns.

> [!atencao] Comentário mentiroso
>
> Um comentário desatualizado é pior do que nenhum, porque as pessoas acreditam nele. Mudou a linha, leia o comentário de cima.
