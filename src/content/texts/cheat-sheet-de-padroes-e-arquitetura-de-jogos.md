> [!definicao]
>
> **Padrões** são respostas que já têm nome. Aqui, do lado do **problema**: procure a sua dor na primeira coluna.

> [!analogia] O caderno de encaixes
>
> O seu Tião tem um caderno: "duas peças que giram: pino. Peça que solta: trava. Peça que não mexe: **cola**". Ele não usa todos em cada brinquedo. Um cavalinho com sete encaixes desmonta sozinho.

## Do problema ao padrão

| Dor | Padrão | Não use se |
| --- | --- | --- |
| Muitos `if` sobre o que o personagem está fazendo | **State** | Há só dois estados |
| Som, placar e conquista querem saber da mesma morte | **Observer**, eventos | Só um interessado |
| Desfazer, gravar, trocar botões | **Command** | Não há desfazer nem troca |
| Criar inimigo pelo nome lido de um arquivo | **Factory** | São dois tipos fixos |
| Mil balas criadas e apagadas por segundo | **Object Pool** | O medidor não reclamou |
| Mil árvores com o mesmo modelo | **Flyweight** | São cinco |
| Recalcular só se mudou | **Dirty Flag** | A conta é barata |
| Ler enquanto outro escreve | **Double Buffer** | Uma thread só |
| Quem está perto de mim? | **Spatial Partition** | Vinte objetos |
| Trocar o comportamento durante o jogo | **Strategy** | Nunca troca |
| Cem tipos de espada | **Type Object**, por dados | São três |
| Muita coisa com muitas partes | **Componentes** ou **ECS** | Jogo pequeno |

## O laço

```cpp laco.cpp
#include <print>

int main() {
    const double passo = 1.0 / 60;          // a física anda sempre em pedaços iguais
    double sobra = 0, posicao = 0, antes = 0;
    int passos = 0;
    for (double quadro : {0.016, 0.033, 0.500, 0.010}) {        // tempos de quatro quadros
        if (quadro > 0.1) quadro = 0.1;     // travou? não tente recuperar tudo
        sobra += quadro;
        while (sobra >= passo) { antes = posicao; posicao += 6 * passo; sobra -= passo; ++passos; }
        double entre = sobra / passo;       // desenhe entre o passo anterior e o atual
        std::println("passos: {:>2}   desenho em {:.3f}", passos, antes + (posicao - antes) * entre);
    }
}
```

O resultado:

```text saída
passos:  0   desenho em 0.000
passos:  2   desenho em 0.194
passos:  8   desenho em 0.794
passos:  9   desenho em 0.854
```

## Um estado e um evento, no mínimo

```cpp minimo.cpp
#include <functional>
#include <print>
#include <string>
#include <variant>
#include <vector>

struct Parado {}; struct Pulando { float tempo; }; struct Caido { int ate; };
using Estado = std::variant<Parado, Pulando, Caido>;                // cada estado leva só o que é dele

template <typename... Q> struct Evento {
    std::vector<std::function<void(Q...)>> ouvintes;
    void operator()(Q... q) const { for (const auto& f : ouvintes) f(q...); }
};

int main() {
    Evento<std::string> morreu;
    morreu.ouvintes.push_back([](const std::string& n) { std::print("som de {}; ", n); });
    morreu.ouvintes.push_back([](const std::string& n) { std::println("placar +1 por {}", n); });

    Estado e = Pulando{0.3f};
    if (auto* p = std::get_if<Pulando>(&e); p && p->tempo > 0.2f) e = Caido{3};
    if (std::holds_alternative<Caido>(e)) morreu("robô");
}
```

O resultado:

```text saída
som de robô; placar +1 por robô
```

## Componentes ou ECS

| | Objetos com componentes | ECS |
| --- | --- | --- |
| Como é | Cada objeto tem uma lista de partes | Entidade é um número, dados em listas, sistemas passam por elas |
| Bom para | Centenas de coisas diferentes | Milhares de coisas parecidas |
| Custa | Memória espalhada | Pensar diferente |

## Ordem de um quadro

**Quase sempre nesta ordem**

```fluxo
Entrada -> Rede -> Lógica e IA -> Física em passos fixos -> Animação -> Câmera -> Desenho -> Som
```

Câmera **depois** do movimento. Invertido, tudo treme.

## Separações que pagam

- Regras do jogo **sem** incluir a biblioteca de desenho: dá para testar.
- Quem quer, quem decide, quem mostra: entrada, lógica, tela.
- Números em arquivo, recarregados sem fechar.
- A plataforma atrás de uma interface pequena.

> [!atencao] Singleton em toda parte
>
> `Som::pegar().tocar()` é prático, e esconde quem depende de quem. Depois, o teste não roda, e a ordem de desligar vira loteria. Passe o que a função precisa. Deixe no máximo o **registro de mensagens** como global.
