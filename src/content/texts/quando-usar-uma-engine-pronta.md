> [!definicao]
>
> Uma **engine pronta** entrega hoje o que você levaria anos para escrever, e cobra com menos controle e com a licença dela. A **engine própria** entrega exatamente o que você precisa, e cobra com o seu tempo, para sempre. Esta é a conta entre as duas.

> [!analogia] Pão feito em casa
>
> Fazer pão em casa é ótimo. Você aprende, escolhe a farinha, a cozinha cheira bem. Mas se amanhã às sete há trinta pessoas para o café, você **compra na padaria**. Existe um caso em que nem se discute: a avó que não pode comer glúten, e a padaria do bairro não faz. Aí o forno de casa deixa de ser capricho.

```animacao
pao-feito-em-casa-cpp
```

## A pergunta que decide

```ramos
Por que eu faria a minha?
Quero lançar um jogo, e ele se parece com outros que existem -> Use uma pronta
O jogo depende de algo que nenhuma pronta faz bem -> Prove com um protótipo; talvez seja a sua
Quero entender como funciona por dentro -> Faça a sua, pequena, e sem prazo
Já tenho jogos lançados e uma base que se repete -> Você já tem uma engine; cuide dela
"As prontas são pesadas" -> Meça antes; quase sempre o pesado é o que se pôs dentro
```

O segundo ramo é raro e real. Mundos em que **tudo** se destrói, simulações com centenas de milhares de peças, aparelhos que nenhuma engine atende, jogos que precisam repetir a partida bit por bit. Nesses, a engine é parte do que se vende.

## O que some da conta

Ao imaginar uma engine, todos pensam no desenho e na física. O resto só aparece depois:

| Trabalho | Quando aparece |
| --- | --- |
| Importar modelos e animações de três programas | Quando entra um artista |
| Editor que não perde trabalho | No dia em que ele perde |
| Alt+Tab, duas telas, controle que desliga no meio | Na primeira semana com jogadores |
| Texto em árabe e em japonês | Na tradução |
| Placa de vídeo que só falha em um driver | No lançamento |
| Exigências de cada console | Na porta do console |
| Ensinar quem chega na equipe | A cada contratação |

Cada linha é resolvível. Juntas, são anos. E a lista **não termina**: sistemas, placas e lojas mudam sem perguntar.

## Uma conta em números

Estes valores são inventados, para mostrar a conta. Troque pelos seus:

```cpp conta.cpp
#include <print>

struct Caminho { const char* nome; double inicio, porAno, atrito; };   // meses de trabalho

int main() {
  const double jogo = 18;                                // meses de trabalho só do jogo
  const Caminho caminhos[] = {
      {"engine pronta", 2, 1, 0.10},                     // aprender; atualizar; brigar com ela
      {"engine própria", 14, 4, 0.00}};                  // escrever; manter; nenhum atrito
  std::println("{:<16}{:>9}{:>9}{:>9}", "meses até lançar", "1 jogo", "2 jogos", "4 jogos");
  for (const Caminho& c : caminhos) {
    std::print("{:<16}", c.nome);
    for (int n : {1, 2, 4}) {
      const double doJogo = n * jogo * (1 + c.atrito), anos = (c.inicio + doJogo) / 12;
      std::print("{:>9.0f}", c.inicio + doJogo + anos * c.porAno);
    }
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra conta.cpp -o conta && ./conta
```

```text saída
meses até lançar   1 jogo  2 jogos  4 jogos
engine pronta          24       45       88
engine própria         43       67      115
```

Com estes números, a própria perde com um jogo, com dois e com quatro. Para ela ganhar, o **atrito** precisaria ser grande: a parte do jogo que se gasta contornando a engine pronta. Com `0.60` no lugar de `0.10`, a própria passa à frente no quarto jogo, e não antes. É o que acontece quando o jogo pede algo que a pronta não foi feita para fazer.

A conta ensina o que investigar. Em vez de discutir gosto, gaste duas semanas fazendo **a parte mais estranha** do seu jogo na engine pronta. Se ela sair, a dúvida acabou.

## O caminho do meio

Entre "tudo pronto" e "tudo meu" há degraus:

| Degrau | Exemplo | Você escreve |
| --- | --- | --- |
| Engine pronta, com um módulo seu | Unreal com C++, [Godot com GDExtension](/conceitos/godot-com-cpp-gdextension) | A parte diferente |
| Engine aberta, modificada | Godot, O3DE | A mudança, e a atualização dela a cada versão |
| Framework | [raylib](/conceitos/raylib-por-dentro), [SDL](/conceitos/sdl-em-jogos), [SFML](/conceitos/sfml-em-jogos) | Estrutura e ferramentas |
| Peças montadas | SDL, [EnTT](/conceitos/entt-ecs-pronto-em-jogos), Box2D, ImGui | A cola e o jogo |
| Do zero | A sua | Tudo |

O primeiro degrau resolve muita coisa que parecia pedir uma engine nova. E a Bancada deste módulo está no quarto: a maior parte das peças difíceis veio pronta.

## O que você leva daqui

Quem escreveu uma engine pequena lê a documentação da Unreal de outro jeito. O passo fixo, a ordem dos sistemas, o handle e o grafo de quadro deixam de ser nomes. É um bom resultado, mesmo que o seu próximo jogo saia em uma engine pronta.

Para escolher qual, siga para [Como escolher uma engine](/conceitos/como-escolher-uma-engine).

> [!nao] Mostrar no portfólio
>
> Para vagas de programação de engine e de gráficos, uma engine pequena **com um jogo rodando** mostra mais que uma grande pela metade. Veja [Montar um portfólio de jogos](/conceitos/montar-um-portfolio-de-jogos).

> [!atencao] Engine como fuga
>
> Escrever engine é confortável: o compilador diz se está certo. Fazer jogo é incômodo: alguém vai jogar e achar chato. Se faz três meses que o seu projeto não tem nada **jogável**, a engine virou um jeito de adiar.
