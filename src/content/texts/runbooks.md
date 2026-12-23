> [!definicao]
>
> **Runbook** é a receita para um problema conhecido: o que olhar, o que fazer e quando chamar ajuda. É escrita com calma, para quem vai ler sem nenhuma.

> [!analogia] O cartão do avião
>
> Na emergência, o piloto não confia na memória. Ele abre a lista e segue.
>
> E ele voa há vinte anos.

## Primeiro, estancar

```animacao
mitigar-antes-de-entender
```

Durante o incidente, a pergunta não é “por que quebrou?”. É **“como paro o estrago?”**. Entender vem depois, com o sistema de pé.

Os remédios mais rápidos, nesta ordem:

1. **Desligar** a função nova, pela [flag](/conceitos/feature-flags-e-rollout).
2. **Voltar** a versão anterior.
3. **Reduzir a carga:** pausar relatórios, limitar quem abusa.
4. **Aumentar** réplicas, se o gargalo for mesmo elas.

> [!tatica] A primeira pergunta
>
> **O que mudou?** Deploy, flag, configuração, migration. A maioria dos incidentes começa em uma mudança recente.

## Um runbook de verdade

Curto, com comandos prontos para copiar e o resultado esperado:

```text runbooks/orders-api-errors.md
ALERTA       OrdersApiErrorBudgetBurn
IMPACTO      Clientes não conseguem finalizar a compra
DONO         Time Checkout, canal #checkout-oncall
PAINEL       https://grafana.exemplo.com/d/orders-api
ATUALIZADO   12/2026, por quem usou por último

1. HOUVE DEPLOY NA ÚLTIMA HORA?
   kubectl rollout history deployment/orders-api
   Sim: kubectl rollout undo deployment/orders-api
   Esperado: os erros caem em até 3 minutos. Se caíram, vá para o passo 5.

2. O BANCO RESPONDE?
   Painel, linha "Banco": p99 acima de 500 ms ou conexões no limite?
   Sim: siga o runbook postgres-saturado.

3. O PROVEDOR DE PAGAMENTO ESTÁ FORA?
   Painel, linha "Dependências". Página: https://status.exemplo.com
   Sim: ligue a flag payments-fallback. Pedidos ficam pendentes.

4. NADA DISSO?
   15 minutos sem melhora: chame o segundo plantonista.

5. DEPOIS
   Confirme 10 minutos sem erro. Avise no canal. Abra o postmortem.
```

O teste de um runbook: alguém que **não** o escreveu consegue seguir às três da manhã?

## Quem faz o quê

Quando há mais de duas pessoas, papéis evitam que todos mexam na mesma coisa:

| Papel | Faz | Não faz |
| --- | --- | --- |
| **Comando** | Decide e distribui | Não digita comandos |
| **Operação** | Investiga e executa | Não responde a mensagens |
| **Comunicação** | Avisa clientes e diretoria | Não promete prazo |

O processo completo, com severidades e postmortem, está em [Incident Management](/conceitos/incident-management).

## A linha do tempo

Anote **enquanto acontece**, com horário. Depois, ninguém lembra:

```text
14:02  alerta disparou, 4% de erro
14:05  Ana assume o comando
14:07  deploy das 13:55 identificado como suspeito
14:09  rollback iniciado
14:12  erro em 0,1%
14:25  incidente encerrado
```

É dela que saem os números que importam: quanto demorou para **perceber** e quanto demorou para **resolver**.

## O que ter pronto antes

- **Um painel** com as métricas RED, por versão
- **Alertas** com link para o runbook
- **Rollback** testado, em um comando
- **Um dono** para cada serviço
- **Acessos** que funcionam para quem está de plantão

## Erros comuns

### 1. Runbook desatualizado

O comando não existe mais. Quem usou por último corrige, **no mesmo dia**.

### 2. Receita que deveria ser código

Se são sempre os mesmos três comandos, automatize. Runbook é para o que exige julgamento.

### 3. Procurar culpado

Quem tem medo de contar esconde, e o problema volta. Pergunte o que no sistema **permitiu** o erro.
