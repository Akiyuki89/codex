> [!definicao]
>
> Todo bom líder de tecnologia deve manter **cinco variáveis** sob controle: performance e otimização, escalabilidade, tempo de desenvolvimento, custo e complexidade.

```diagrama
cinco-variaveis
```

Essas variáveis não devem ser analisadas isoladamente. **Toda decisão técnica modifica o equilíbrio entre elas:**

| Ao tentar | Você pode |
| --- | --- |
| Melhorar a performance | Aumentar o custo |
| Reduzir o tempo de desenvolvimento | Criar limitações futuras |
| Buscar escalabilidade prematuramente | Elevar a complexidade sem gerar valor real |
| Escolher a solução mais barata | Aumentar o esforço operacional e o risco de indisponibilidade |

## O papel do líder

> [!nao] Não é
>
> Maximizar todas as variáveis ao mesmo tempo. Isso raramente é possível.

> [!sim] É
>
> Entender o contexto, identificar quais fatores são prioritários naquele momento e construir o melhor equilíbrio possível.

---

> [!atencao] Antes de prometer
>
> Nunca se deve prometer prazo, desempenho, escala ou economia sem compreender quais dessas variáveis serão afetadas. Toda escolha possui um custo, ainda que ele não apareça imediatamente.

## Exemplo: BullMQ ou RabbitMQ?

Considere uma aplicação que precisa processar tarefas de forma assíncrona utilizando filas. O time é composto majoritariamente por desenvolvedores plenos e juniores.

Antes de escolher a tecnologia, é necessário analisar o cenário.

### BullMQ

O [BullMQ](/tecnologias/bullmq) utiliza, por padrão, Redis ou Valkey como infraestrutura e possui uma integração bastante natural com aplicações Node.js. Desde a versão 6, também pode usar PostgreSQL.

**Pode ser adequado quando:**

- a equipe já possui experiência com JavaScript, TypeScript e Redis;
- o principal objetivo é processar jobs em background;
- existem tarefas como envio de e-mails, geração de relatórios, processamento de arquivos ou execução de rotinas;
- é necessário implementar rapidamente retries, atrasos, prioridades e jobs agendados;
- a empresa já mantém Redis ou Valkey em sua infraestrutura.

**Normalmente oferece:**

- menor tempo de aprendizado;
- desenvolvimento mais rápido;
- menor complexidade inicial;
- infraestrutura potencialmente mais barata;
- boa performance para processamento de jobs.

### RabbitMQ

O [RabbitMQ](/tecnologias/rabbitmq) é um message broker completo, criado para cenários de mensageria entre diferentes aplicações e serviços.

**Pode ser mais adequado quando:**

- vários sistemas precisam trocar eventos e mensagens;
- os serviços usam linguagens diferentes e precisam de um protocolo comum, como o AMQP;
- são necessários exchanges, routing keys, filas distintas e regras avançadas de roteamento;
- o sistema precisa de maior controle sobre entrega, confirmação, rejeição e redirecionamento de mensagens;
- a mensageria é parte central da arquitetura distribuída.

**Oferece maior flexibilidade e recursos avançados, mas geralmente cobra isso por meio de:**

- maior curva de aprendizado;
- mais conceitos arquiteturais;
- maior esforço de configuração;
- maior complexidade operacional;
- maior tempo de desenvolvimento inicial.

---

> [!atencao] Cuidados com o BullMQ
>
> Sua dependência do Redis exige cuidado com persistência, memória e políticas de remoção de dados.

> [!atencao] Cuidados com os dois
>
> Concorrência, [idempotência](/conceitos/idempotencia) e recuperação de falhas precisam ser planejadas em qualquer sistema de filas.

## Comparação contextual

| Critério | BullMQ | RabbitMQ |
| --- | --- | --- |
| Performance | Alta para jobs, e depende do Redis | Alta para mensagens, e varia com as garantias de entrega escolhidas |
| Complexidade inicial | Menor | Maior |
| Tempo de desenvolvimento | Geralmente menor | Geralmente maior |
| Custo de infraestrutura | Pode ser menor com Redis/Valkey existente | Pode ser maior com broker dedicado |
| Processamento de jobs | Excelente | Possível, mas não é seu único propósito |
| Mensageria entre serviços | Mais limitada | Mais completa |
| Roteamento avançado | Limitado | Forte |
| Curva de aprendizado para times Node.js | Menor | Maior |
| Escalabilidade | Boa, com planejamento | Boa, com maior flexibilidade |
| Operação | Simples no início, mas exige cuidado com Redis | Mais complexa, porém especializada |

## Decisão recomendada para esse cenário

> [!sim] BullMQ, se o objetivo é executar tarefas
>
> Para um time majoritariamente composto por desenvolvedores plenos e juniores, com uma aplicação Node.js que precisa apenas executar tarefas assíncronas, o BullMQ provavelmente seria a escolha mais pragmática.
>
> Ele reduz o tempo de desenvolvimento, diminui a curva de aprendizado e pode aproveitar uma infraestrutura Redis ou Valkey já existente.

> [!atencao] RabbitMQ, se o objetivo é integrar sistemas
>
> Caso a necessidade seja construir uma [arquitetura orientada a eventos](/conceitos/arquitetura-orientada-a-eventos), integrar vários microsserviços ou utilizar regras avançadas de roteamento, o RabbitMQ provavelmente será uma escolha mais sustentável, mesmo adicionando complexidade e custo no início.

## O princípio fundamental

Uma decisão técnica não deve ser baseada em qual ferramenta parece mais moderna, robusta ou sofisticada. Ela deve ser baseada na capacidade da solução de atender ao problema atual sem bloquear a evolução futura.

Um bom líder não escolhe a tecnologia mais poderosa. Escolhe a tecnologia cuja complexidade o time consegue absorver e cujo custo faz sentido para o estágio do produto.

> [!definicao]
>
> A decisão correta não é aquela que elimina todos os riscos. É aquela que torna os riscos **visíveis, controláveis e compatíveis** com os objetivos do negócio.
