> [!definicao]
>
> São as três **qualidades** que o SonarQube mede. **Confiabilidade** é funcionar como se espera, mesmo na hora ruim. **Segurança** é não poder ser usado contra você. **Manutenibilidade** é poder ser entendido e alterado sem quebrar.

> [!analogia] Três perguntas ao comprar um carro usado
>
> "Ele me deixa na estrada?" é **confiabilidade**. "Qualquer um leva com uma chave de fenda?" é **segurança**. "Acho peça, e o mecânico entende?" é **manutenibilidade**. O carro importado raríssimo responde bem às duas primeiras. Na primeira batida, você descobre a terceira.

```animacao
tres-perguntas-do-usado-sonar
```

## As três, com exemplo

| Qualidade | Exemplo de problema | Quem sofre |
| --- | --- | --- |
| Confiabilidade | Conexão aberta que ninguém fecha | Quem está usando |
| Segurança | Senha escrita no código | O dono dos dados |
| Manutenibilidade | Função com sete níveis de `if` | Quem vai mudar amanhã |

## Um problema, duas qualidades

Nos servidores em modo MQR, cada regra diz **quais** qualidades ela afeta, e com que força em cada uma. Pergunte ao servidor:

```bash
curl -s -u "$SONAR_TOKEN:" \
  "$SONAR/api/rules/search?languages=js&ps=500" |
  jq -r '[.rules[] | select((.impacts // []) | length > 1)][:6][]
         | "\(.key)  \(.name)\n    \([.impacts[] | "\(.softwareQuality) \(.severity)"] | join(" | "))"'
```

```text regras de JavaScript que afetam mais de uma
javascript:S5973  Tests should be stable
    MAINTAINABILITY MEDIUM | RELIABILITY MEDIUM
javascript:S6807  DOM elements with ARIA roles should have the required properties
    MAINTAINABILITY MEDIUM | RELIABILITY LOW
javascript:S6811  DOM elements with ARIA role should only have supported properties
    MAINTAINABILITY MEDIUM | RELIABILITY LOW
javascript:S6821  DOM elements with ARIA roles should have a valid non-abstract role
    RELIABILITY MEDIUM | MAINTAINABILITY LOW
javascript:S6822  No redundant ARIA role
    MAINTAINABILITY MEDIUM | RELIABILITY LOW
javascript:S6824  No ARIA role or property for unsupported DOM elements
    MAINTAINABILITY MEDIUM | RELIABILITY LOW
```

Faz sentido: um trecho confuso atrapalha quem muda **e** esconde erro.

## Qual vem primeiro

```ramos
Três listas, uma tarde
Há problema de segurança em algo exposto na internet -> Ele
O sistema cai ou erra conta toda semana -> Confiabilidade
Está estável, mas cada mudança demora o triplo -> Manutenibilidade
Nada urgente -> A do código que o time mais mexe
```

Não é uma ordem de importância para sempre. Manutenibilidade esquecida vira falta de confiabilidade: código que ninguém entende é código em que todo mundo erra.

## O que elas não cobrem

O SonarQube não dá nota para **desempenho**, **acessibilidade** ou **facilidade de uso**. Algumas regras tocam nesses assuntos, mas não há uma letra para eles. Um sistema nota AAA pode ser lento e impossível de usar.

> [!nao] Três letras, três conversas
>
> "O projeto está em C" não quer dizer nada. C em segurança é assunto para hoje. C em manutenibilidade é assunto para o planejamento do mês. Diga sempre a letra **e** a pergunta.

> [!atencao] O carro usado
>
> Ele me larga na estrada? Alguém leva? O mecânico entende? As três perguntas são diferentes, e uma resposta boa não compensa outra ruim.
