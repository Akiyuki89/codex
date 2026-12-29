> [!definicao]
>
> A **pirâmide da dor**, criada por David Bianco em 2013, organiza as pistas de um ataque pelo **incômodo** que causamos ao atacante quando passamos a reconhecê-las.

> [!analogia] O jeito de andar
>
> Um menino toca a campainha e foge. Você decora o **boné** vermelho. Amanhã, ele vem de azul. Decora a **bicicleta**: ele pede a do primo. Aí você repara no **jeito**: ele sempre vem às cinco, olha para os **dois lados**, toca com o **cotovelo** e corre para a esquerda. Boné, ele troca em um segundo. O **jeito**, ele nem sabe que tem.

```animacao
jeito-de-andar-cy
```

## Os seis andares

| Andar | Exemplo | Para trocar, ele leva |
| --- | --- | --- |
| **Comportamento** | “Apaga as cópias antes de cifrar” | Meses: precisa reaprender |
| **Ferramenta** | Um programa específico | Semanas |
| **Marca de rede ou máquina** | Nome de tarefa, formato do pedido | Dias |
| **Domínio** | `atualiza-portal.example` | Horas |
| **Endereço IP** | `198.51.100.7` | Minutos |
| **Hash de arquivo** | `9a0c…` | Segundos |

O hash fica na base porque mudar **um byte** do arquivo gera outro. O texto original está em [Enterprise Detection & Response](https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html).

## A mesma noite, em cada andar

Durante um incidente no portal fictício, alguém escreveu seis regras possíveis:

| Regra | Pegaria o próximo ataque? |
| --- | --- |
| Arquivo com este hash | Quase nunca |
| Conexão com `198.51.100.7` | Por uns dias |
| Consulta a este domínio | Por umas semanas |
| Tarefa agendada chamada `AtualizaPortal` | Talvez |
| Uso deste programa de cópia remota | Provável |
| Conta de serviço que **cria conta** e depois **envia muitos dados** | **Sim** |

## Então a base não serve?

Serve, para outra pergunta. São dois trabalhos:

**Hoje e amanhã**

```fluxo
Hoje: quem mais tem este hash? Quem falou com este IP?
Bloqueie e procure em 90 dias de histórico
Amanhã: qual foi o jeito dele?
Escreva uma regra para o jeito
Dê data de validade ao IP
```

Durante o incidente, o hash responde em segundos “quais máquinas têm isto?”. Nada é tão rápido e preciso.

## Validade

| Pista | Sai da lista em |
| --- | --- |
| IP | 30 dias |
| Domínio | 90 dias |
| Hash | 1 ano: não atrapalha, só ocupa |
| Comportamento | Revisão anual |

Uma lista de IPs que só cresce vira uma lista de **inocentes**: o endereço já é de outra pessoa.

## Medir a sua pirâmide

Conte quantas regras você tem em cada andar:

- [ ] Mais da metade está nos três de baixo? A próxima regra é do topo
- [ ] As de cima têm teste?
- [ ] As de baixo têm data para sair?
- [ ] Quando uma de baixo tocou, alguém tentou escrever a de cima?

O projeto [Summiting the Pyramid](https://center-for-threat-informed-defense.github.io/summiting-the-pyramid/), do MITRE, ajuda a dar nota à robustez de uma regra.

> [!nao] Medir inteligência por quantidade de indicadores
>
> “Importamos dois milhões de IPs” enche a base da pirâmide. O custo de busca sobe, os enganos também, e o atacante já trocou de boné.

> [!atencao] O topo também tem alarme falso
>
> “Conta que cria conta e envia dados” pode ser a migração do sistema. Regras de comportamento precisam de mais **contexto** e de mais paciência no ajuste. É o preço de durarem.
