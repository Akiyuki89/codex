> [!definicao]
>
> **Estratégia de deploy** é o jeito de trocar a versão antiga pela nova. Todas respondem à mesma pergunta: **se a nova estiver quebrada, quantas pessoas vão perceber?**

> [!analogia] A ponte nova
>
> Você pode demolir a antiga e torcer. Ou construir ao lado, deixar passar um carro, depois dez, e só então derrubar a primeira.

## As opções

| | Rolling | Blue/green | Canary |
| --- | --- | --- | --- |
| **Como** | Troca as réplicas uma a uma | Sobe tudo ao lado e vira a chave | Manda 5% para a nova, depois mais |
| **Quem sente o erro** | Cada vez mais gente | Todos, por pouco tempo | 5% |
| **Para voltar** | Minutos | Segundos | Segundos |
| **Custo extra** | Quase nenhum | O dobro, durante a troca | Pequeno |
| **Exige** | Health check | Duas pilhas | Métricas **por versão** |

O **rolling** é o padrão do Kubernetes e basta para muita gente. Suba para canary quando um erro de cinco minutos custar caro.

```animacao
canary-decide-sozinho
```

## Canary só funciona com comparação

Mandar 5% e “ver se está tudo bem” não é canary. É esperança. Marque cada métrica com a versão:

```ts version.metric.ts
import { Gauge } from 'prom-client';
import { registry } from './metrics';

new Gauge({
  name: 'app_info',
  help: 'Versão em execução',
  labelNames: ['version'],
  registers: [registry],
}).set({ version: process.env.APP_VERSION ?? 'dev' }, 1);
```

```text
# Taxa de erro de cada versão, lado a lado
sum by (version) (
  rate(http_request_duration_seconds_count{status=~"5.."}[5m])
    * on (instance) group_left (version) app_info
)
/
sum by (version) (
  rate(http_request_duration_seconds_count[5m])
    * on (instance) group_left (version) app_info
)
```

Compare com a versão antiga **no mesmo período**. E espere ter volume: com 20 requisições, nenhum número significa nada.

Ferramentas como o Argo Rollouts e o Flagger fazem isso sozinhas: aumentam, consultam a métrica e desistem se ela piorar.

## Rollback: o banco não volta

Durante o deploy, as **duas versões** rodam juntas, no mesmo banco. E, se você voltar, a antiga precisa encontrar tudo no lugar.

Renomear uma coluna de uma vez quebra as duas coisas. Faça em etapas:

```fluxo
Expandir: cria a coluna nova
Escrever nas duas
Copiar os dados antigos
Ler da nova
Contrair: remove a antiga
```

```sql
-- Deploy 1: expandir. A versão antiga nem percebe
ALTER TABLE customers ADD COLUMN full_name text;

-- A aplicação passa a gravar em name e em full_name

-- Entre os deploys: copiar aos poucos, em lotes
UPDATE customers SET full_name = name
WHERE id IN (
  SELECT id FROM customers WHERE full_name IS NULL AND name IS NOT NULL LIMIT 1000
);

-- Deploy 2: a aplicação lê full_name, e ainda grava nas duas

-- Deploy 3, dias depois: contrair. Ninguém mais usa name
ALTER TABLE customers DROP COLUMN name;
```

Cada etapa é compatível com a anterior. Por isso, **qualquer uma** pode voltar.

> [!atencao] Apagar é o único passo sem volta
>
> Espere alguns dias. Coluna sobrando não incomoda ninguém. Coluna faltando, sim.

## Sem derrubar ninguém

No Nest, a troca limpa depende de três coisas:

1. **Readiness** de verdade, para a nova só receber quando estiver pronta.
2. **Encerramento com calma:** `enableShutdownHooks()` e o tempo de despedida do [Terminus](/conceitos/health-checks).
3. **Mensagens compatíveis:** a versão antiga pode receber da fila um trabalho criado pela nova.

## Antes de apertar o botão

- Os testes passaram **nesta** imagem?
- A migration é compatível com a versão que está no ar?
- Sei qual número vou olhar, e qual valor me faz voltar?
- O rollback é um comando, e alguém já o executou?
- Há gente acordada pelas próximas duas horas?

## Erros comuns

### 1. Migration dentro do `main.ts`

Dez réplicas sobem, e dez tentam migrar. Rode em um passo separado, antes do deploy.

### 2. Consertar para a frente, com pressa

“É só uma linha.” Volte primeiro. Corrija com o sistema de pé.

### 3. Deploy enorme

Com 40 mudanças juntas, qual quebrou? Lançar menos de cada vez é a melhor estratégia de todas.

---

> [!dominio] Critério de domínio
>
> Em um ambiente de teste, **degrade o banco de propósito**: deixe as consultas lentas. Depois, sem abrir o código, mostre a causa usando só:
>
> - a **métrica** que mudou primeiro;
> - o **trace** que aponta o trecho lento;
> - o **log** da requisição afetada.
>
> Se precisou ler o código para descobrir, falta observabilidade.
