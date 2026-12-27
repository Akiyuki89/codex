> [!definicao]
>
> O **Street Heat** é um mod para *Cyberpunk 2077*. Cada crime aumenta o seu “calor” com a polícia da cidade, a NCPD, e o calor vira de **0 a 5 estrelas** de procurado. Com o tempo, ele esfria. O que importa aqui é **como o código é dividido**: isso se chama **arquitetura limpa** (*Clean Architecture*).

> [!analogia] O truco na mesa e no celular
>
> As regras do truco são as mesmas no bar, em casa ou no celular. Muda o baralho, muda a tela, muda quem dá as cartas, mas o **zap continua valendo mais**. As regras não sabem onde estão sendo jogadas. Neste mod, a regra do procurado também não sabe que existe um jogo em volta dela.

```animacao
truco-em-toda-mesa-lua
```

O código vem do repositório [architectural-models](https://github.com/Akiyuki89/architectural-models/tree/main/mod_in_lua), feito para servir de modelo. Lá existe também um gêmeo em C++, com as mesmas regras.

## O que ele faz

| Crime | Calor que soma |
| --- | --- |
| `minor` (leve) | 50 |
| `assault` (agressão) | 150 |
| `homicide` (homicídio) | 400 |
| `cyberpsycho` (surto) | 800 |

| Calor | Estrelas |
| --- | --- |
| menos de 50 | 0 |
| a partir de 50 | 1 |
| a partir de 150 | 2 |
| a partir de 350 | 3 |
| a partir de 600 | 4 |
| a partir de 900 | 5 |

O calor nunca passa de 1000 nem fica abaixo de 0. A cada segundo sem crime, caem 10 pontos.

## As quatro camadas

Pense numa cebola. No meio fica o que é mais importante e muda menos. Na casca fica o que depende do jogo.

| Camada | Pergunta que ela responde | Conhece o jogo? |
| --- | --- | --- |
| `domain` | Quais são as regras? | Não |
| `application` | O que acontece, passo a passo? | Não |
| `adapters` | Como traduzir de um lado para o outro? | Só na fala |
| `infrastructure` | Como ligar no jogo de verdade? | Sim |

**Quem pode chamar quem**

```fluxo
infrastructure: a casca, conhece todas
adapters: conhece application e domain
application: conhece só o domain
domain: não conhece ninguém
```

Essa é a **regra de dependência**: a seta aponta sempre para dentro. Se amanhã o jogo mudar, você mexe na casca. A regra fica quieta.

## As pastas

```arvore
mod_in_lua/
├── init.lua                      # liga todas as peças
├── domain/                       # regras puras
│   ├── entities/
│   │   └── wanted_state.lua      # o estado de procurado
│   ├── value_objects/
│   │   ├── heat_points.lua       # calor, de 0 a 1000
│   │   ├── wanted_level.lua      # de 0 a 5 estrelas
│   │   └── crime_severity.lua    # quanto vale cada crime
│   └── ports/
│       ├── wanted_repository.lua # contrato: guardar e buscar
│       └── ncpd_dispatcher.lua   # contrato: avisar a polícia
├── application/                  # casos de uso
│   ├── dto/
│   │   └── commands.lua
│   └── usecases/
│       ├── report_crime.lua
│       ├── tick_decay.lua
│       └── clear_wanted.lua
├── adapters/                     # tradutores
│   ├── controllers/
│   │   └── game_event_controller.lua
│   ├── gateways/
│   │   ├── session_wanted_repository.lua
│   │   └── cet_ncpd_dispatcher.lua
│   └── presenters/
│       └── hud_presenter.lua
├── infrastructure/               # a ponta que toca o jogo
│   ├── cet/
│   │   ├── bindings.lua
│   │   └── game_thread.lua
│   ├── config/
│   │   └── mod_config.lua
│   └── logging/
│       └── logger.lua
└── tests/                        # provas, sem abrir o jogo
```

## Baixe e rode

```bash
git clone https://github.com/Akiyuki89/architectural-models.git
cd architectural-models/mod_in_lua
lua tests/run_all.lua
```

A última linha deve dizer:

```text
5 passou, 0 falhou
```

Nenhum jogo foi aberto. É esse o ganho.

## O caminho deste projeto

1. [As regras](/conceitos/dominio-do-mod-em-lua): calor, estrelas e crimes.
2. [Os casos de uso](/conceitos/casos-de-uso-do-mod-em-lua): o passo a passo.
3. [Os tradutores](/conceitos/adaptadores-do-mod-em-lua): entre a regra e o jogo.
4. [A montagem](/conceitos/montagem-do-mod-em-lua): o `init.lua` liga tudo.
5. [Os testes](/conceitos/testes-do-mod-em-lua): provar sem jogar.
6. [Do terminal para o jogo](/conceitos/levar-o-mod-para-o-jogo): o que falta e como completar.

> [!nao] Usar isto em tudo
>
> São 24 arquivos para uma regra pequena. Num mod de vinte linhas, um arquivo só resolve. A divisão compensa quando as regras crescem, quando mais gente mexe ou quando testar dentro do jogo é lento.
