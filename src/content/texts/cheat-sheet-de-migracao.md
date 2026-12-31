> [!definicao]
>
> Página de **consulta**: ache a sua situação, siga para o artigo e volte aqui na próxima etapa.

> [!analogia] O mapa do metrô
>
> Ele não mostra as ruas nem as árvores. Mostra a linha, a próxima estação e onde trocar de trem. Para se achar no meio da viagem, é o que basta.

```animacao
mapa-do-metro-arq
```

## Qual técnica?

```ramos
O que eu quero trocar?
Um site ou API, rota por rota -> Strangler Fig
Uma peça no meio do código -> Branch by Abstraction
Uma coluna ou um formato -> Expandir e contrair
O banco inteiro -> Backfill, captura de mudanças e conferência
Um módulo que precisa de vida própria -> Extrair um serviço
Tudo está misturado -> Monolito modular primeiro
Os nomes do antigo estão vazando -> Anti-Corruption Layer
```

## Como lançar

| Quero | Use | Preço |
| --- | --- | --- |
| Comparar sem ninguém ver | [Shadow Traffic](/conceitos/shadow-traffic) | Dobro de trabalho, cuidado com efeitos |
| Volta em um clique | [Blue/Green](/conceitos/blue-green-deployment) | Dois ambientes |
| Machucar pouca gente | [Canary](/conceitos/canary-deployments) | Duas versões por dias |
| Desligar só uma função | [Feature Flag](/conceitos/feature-flags-na-arquitetura) | Código com dois caminhos |

Dá para juntar: sombra por uma semana, canário por três dias e uma flag para emergência.

## A linha do tempo

**Do começo ao fim**

```fluxo
Medir hoje: uso, erros, tempo para mudar
Fotografar o comportamento
Escolher a primeira fatia
Abrir a costura e pôr a portaria
Construir o novo, com o tradutor na fronteira
Ligar as novidades, copiar o passado, conferir
Sombra, canário, 100%
Trocar o dono dos dados, com o antigo acompanhando
Desligar aos poucos, e apagar
```

## Quem é o dono do dado?

| Fase | Grava em | Lê de | Volta |
| --- | --- | --- | --- |
| Preparar | Antigo | Antigo | Imediata |
| Acompanhar | Antigo, e copia | Antigo | Imediata |
| Ler do novo | Antigo, e copia | Novo | Segundos |
| Virar | Novo, e copia de volta | Novo | Minutos |
| Encerrar | Novo | Novo | Não há |

## Antes de cada passo

1. Dá para desfazer? Em quanto tempo?
2. A volta foi testada?
3. As duas versões se entendem, nos dois sentidos?
4. Que número diz que deu certo?
5. Que número manda voltar, e quem decide?
6. O passo serve para algo, mesmo que o projeto pare aqui?

## Sinais de perigo

| Ouvi | Pode ser |
| --- | --- |
| "Só entregamos valor no fim" | Reescrita total disfarçada |
| "Aproveitamos e mudamos também..." | Dois projetos em um |
| "Está 90% pronto" | Falta o difícil |
| "Ninguém usa isso" | Alguém usa, às 2h da manhã |
| "Depois a gente desliga" | Dois aluguéis para sempre |

> [!sim] Uma migração por vez
>
> Trocar a linguagem, o banco e a nuvem no mesmo mês triplica as surpresas e esconde a origem de cada uma.

> [!nao] Usar todas as técnicas
>
> Um sistema pequeno, que pode parar por uma hora no domingo, precisa de um backup, um ensaio e um café. Escolha o mínimo que dá segurança.

> [!atencao] Os dois módulos se completam
>
> Durante a migração, há mais peças e mais rede no meio. As proteções da [folha de resiliência](/conceitos/cheat-sheet-de-resiliencia) valem em dobro.
