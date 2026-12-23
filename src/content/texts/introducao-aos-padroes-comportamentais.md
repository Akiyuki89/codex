> [!definicao]
>
> Os **Padrões Comportamentais** (Behavioral Patterns) são estratégias focadas exclusivamente na **comunicação, interação e divisão de responsabilidades** entre os objetos do seu sistema.

Se os padrões [criacionais](/conceitos/introducao-aos-padroes-criacionais) focam em *fabricar* as peças e os [estruturais](/conceitos/introducao-aos-padroes-estruturais) em *encaixá-las*, os comportamentais focam em como essas peças *conversam* e colaboram para resolver um problema maior sem criar uma teia de aranha de dependências.

## A analogia do time de futebol

Imagine um time de futebol profissional. Contratar os jogadores (Criacional) e definir a formação de quem fica na defesa ou no ataque (Estrutural) não é suficiente para ganhar a partida.

É preciso definir regras dinâmicas de ação e comunicação:

- Quem cobre o lateral quando ele sobe?
- Se o técnico mudar a estratégia no meio do jogo, como a equipe se adapta?
- Quem reage quando o juiz apita?

```animacao
time-de-futebol
```

> [!sim] Os padrões comportamentais são esse “manual de jogadas”.
>
> Eles garantem que os jogadores passem a bola (os dados) de forma inteligente, em vez de todos correrem atrás dela ao mesmo tempo de forma caótica.

Na programação, quando o seu software está em execução, os objetos precisam enviar mensagens uns aos outros, reagir a cliques do usuário ou alterar a forma de calcular um valor no meio do caminho.

Esses padrões criam fluxos claros e coreografados para que essas mensagens trafeguem com eficiência e cada pedaço de código saiba exatamente qual é o seu papel na hora da ação.

## Por que eles são úteis?

- **Comunicação limpa:** evitam que os objetos fiquem engessados uns aos outros apenas para trocar informações. Um componente pode gritar “aconteceu algo!” e quem estiver interessado reage, sem que o gritador precise conhecer o ouvinte intimamente.
- **Delegação inteligente:** permitem passar uma requisição ou tarefa de mão em mão até encontrar o pedaço de código exato que saiba resolvê-la, evitando um arquivo gigantesco (cheio de `if`) tomando todas as decisões do programa sozinho.
- **Flexibilidade em movimento:** permitem trocar toda a lógica ou comportamento de um objeto enquanto o programa está rodando (mudando a “tática do jogo”) sem precisar interromper o sistema ou alterar a estrutura original.
