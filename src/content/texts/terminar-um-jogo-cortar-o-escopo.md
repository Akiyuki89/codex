> [!definicao]
>
> **Escopo** é o tamanho do que você prometeu fazer. A maioria dos jogos abandonados não morreu de código ruim: morreu de **tamanho**. Cortar é a habilidade que mais separa quem termina de quem não termina.

> [!analogia] A mala do carrinho
>
> O neto quer no carrinho buzina, luz, teto que abre e **asa**. O carrinho tem quatro rodas de tampinha. O seu Tião pergunta: "do que ele precisa para ser um carrinho?" Ele **anda**. O resto entra, se couber, depois que andar.

```animacao
carrinho-com-asa-cpp
```

## Faça a conta

O jogo da Faísca, no papel, com as horas de verdade de quem trabalha nele à noite:

```cpp escopo.cpp
#include <print>
#include <string>
#include <vector>

struct Tarefa { std::string nome; int quantos; double horas; char grupo; };   // E essencial, B bom ter, S sonho

int main() {
    std::vector<Tarefa> lista{
        {"andar, pular e luz", 1, 60, 'E'}, {"fases", 12, 14, 'E'},      {"inimigos", 4, 20, 'E'},
        {"menus e salvar", 1, 40, 'E'},     {"som e música", 1, 50, 'E'}, {"fases extras", 18, 14, 'B'},
        {"chefes", 3, 45, 'B'},             {"editor de fases", 1, 120, 'S'}, {"modo online", 1, 400, 'S'}};

    const double por_semana = 10, folga = 1.5;      // tudo leva mais do que se imagina
    double soma = 0;
    for (char g : {'E', 'B', 'S'}) {
        double horas = 0;
        for (const auto& t : lista) if (t.grupo == g) horas += t.quantos * t.horas;
        soma += horas * folga;
        std::println("{:<10} {:>5} h   somando até aqui: {:>5.0f} semanas",
                     g == 'E' ? "essencial" : g == 'B' ? "bom ter" : "sonho", horas, soma / por_semana);
    }
}
```

```bash
g++ -std=c++23 escopo.cpp -o escopo && ./escopo
```

```text saída
essencial    398 h   somando até aqui:    60 semanas
bom ter      387 h   somando até aqui:   118 semanas
sonho        520 h   somando até aqui:   196 semanas
```

Com dez horas por semana, só o essencial já passa de **um ano**. O jogo completo levaria quase quatro. Melhor descobrir isso em uma tarde.

## O que cortar primeiro

| Corte | Por quê |
| --- | --- |
| Modo online | Muda tudo por baixo, e dobra os testes |
| Um **sistema** inteiro | Leva junto a tela, o som, o tutorial e os defeitos dele |
| Quantidade | Oito fases ótimas ganham de vinte mornas |
| Variações | Um final, uma dificuldade |
| Idiomas | No começo, dois |

Cortar 10% de cada coisa não ajuda: continuam existindo todas. Corte **coisas inteiras**.

## O que não cortar

O que faz alguém contar do seu jogo a um amigo. Na Faísca, é a luz que gasta a bateria. Cada tarefa nova responde: "isto deixa a **luz** mais interessante?" Não deixa? Vai para a lista do próximo jogo.

## A lista do próximo jogo

Ideias boas vão chegar, e quase sempre no pior mês. Anote em um arquivo chamado `proximo.txt`. Anotada, a ideia para de incomodar.

## Os últimos dez por cento

Falta "só" menu, opções, controle, pausa, salvar, tela de carregamento, ícone, créditos, textos, outro idioma, testes em outra máquina. Isso é **metade do trabalho**. Comece no meio do projeto, e não no fim.

## Pronto é uma lista

- [ ] Do início ao fim sem cair, três vezes.
- [ ] Alguém que nunca viu o jogo terminou sem ajuda.
- [ ] Funciona em um computador que não é o seu.
- [ ] Som, pausa, sair, salvar.
- [ ] Nada escrito "provisório".

> [!nao] O primeiro jogo
>
> Faça um que caiba em **um mês**. Depois, um de três. Ninguém começa pelo grande, mesmo que conte a história assim.

> [!atencao] O jogo perfeito não existe
>
> Há um dia em que cada ajuste troca um problema por outro. Esse é o dia de lançar.
