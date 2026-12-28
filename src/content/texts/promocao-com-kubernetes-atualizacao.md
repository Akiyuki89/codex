> [!definicao]
>
> Atualizar **sem parar** é trocar cada cópia da loja com clientes dentro. A nova chega, prova que atende, e só então a antiga termina o que estava fazendo e sai.

> [!analogia] A orquestra que não para
>
> O violinista precisa ir embora no meio do concerto. O substituto senta **ao lado**, abre a partitura e começa a tocar junto. O maestro faz um sinal. Só então o primeiro abaixa o arco, **no fim da frase**. A plateia ouviu a mesma música.

```animacao
orquestra-que-nao-para-kubernetes
```

## Os cinco segundos mais importantes

Quando uma cópia vai sair, duas coisas começam **ao mesmo tempo**: ela recebe o aviso para desligar, e a lista de endereços do cluster começa a ser corrigida. A lista precisa chegar ao porteiro. Se a loja desligar primeiro, ele ainda manda gente para uma porta fechada.

```yaml piao/base/loja.yaml (o trecho)
lifecycle: { preStop: { sleep: { seconds: 5 } } }
```

A cópia dorme cinco segundos **atendendo normalmente**, e só então recebe o `SIGTERM`. É a linha mais barata deste projeto.

As outras peças estão no [arquivo da loja](/conceitos/promocao-com-kubernetes-pico):

| Linha | O que garante |
| --- | --- |
| `maxUnavailable: 0` | Ninguém sai antes de um substituto pronto |
| `maxSurge: 25%` | Quantas cópias a mais podem existir na troca |
| `startupProbe` a cada segundo | A cópia nova entra assim que fica pronta |
| `progressDeadlineSeconds: 60` | Depois disso, a troca é declarada travada |

## O banco vem antes

```sql piao/base/banco/001-loja.sql
CREATE TABLE IF NOT EXISTS brinquedos (
  id       int  PRIMARY KEY,
  nome     text NOT NULL,
  centavos int  NOT NULL CHECK (centavos > 0),
  litros   int  NOT NULL CHECK (litros BETWEEN 1 AND 40),
  resta    int  NOT NULL CHECK (resta >= 0) -- a última linha de defesa contra vender o que não há
);
CREATE TABLE IF NOT EXISTS compras (
  chave         uuid        PRIMARY KEY,
  cliente       text        NOT NULL,
  centavos      int         NOT NULL,
  criada_em     timestamptz NOT NULL DEFAULT now(),
  reservada_ate timestamptz NOT NULL DEFAULT '-infinity',
  embalada_em   timestamptz
);
CREATE INDEX IF NOT EXISTS por_embalar ON compras (criada_em) WHERE embalada_em IS NULL;
CREATE OR REPLACE VIEW fila AS SELECT count(*) AS esperando FROM compras WHERE embalada_em IS NULL;

INSERT INTO brinquedos
SELECT n, (ARRAY['Pião','Ioiô','Peteca','Bilboquê','Carrinho'])[1 + n % 5] || ' ' || n, 990 + n * 130, 1 + n % 9, 100000
FROM generate_series(1, 60) AS n
ON CONFLICT DO NOTHING;
```

```sql piao/base/banco/papeis.sql
-- Cada programa com o próprio usuário, que só faz o próprio trabalho.
SELECT format('CREATE ROLE %I LOGIN', p) FROM unnest(ARRAY['loja', 'embalador', 'medidor']) AS p
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = p) \gexec
ALTER ROLE loja PASSWORD :'loja';
ALTER ROLE embalador PASSWORD :'embalador';
ALTER ROLE medidor PASSWORD :'medidor';

GRANT SELECT, UPDATE (resta) ON brinquedos TO loja;
GRANT SELECT (chave), INSERT ON compras TO loja;
GRANT SELECT, UPDATE (reservada_ate, embalada_em) ON compras TO embalador;
GRANT SELECT ON fila TO medidor;
```

```yaml piao/base/migrar.yaml
apiVersion: batch/v1
kind: Job
metadata: { name: migrar, labels: { app.kubernetes.io/component: migracao } }
spec:
  backoffLimit: 6
  template:
    metadata: { labels: { app: migrar, usa-banco: "sim" } }
    spec:
      priorityClassName: venda
      restartPolicy: Never
      automountServiceAccountToken: false
      securityContext: { runAsNonRoot: true, runAsUser: 70, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: migrar
          image: postgres:17-alpine
          command: [sh, -ec]
          args:
            - |
              export PGHOST=banco PGDATABASE=piao PGOPTIONS='-c lock_timeout=3s' PGCONNECT_TIMEOUT=5
              psql -v ON_ERROR_STOP=1 -1 -f /sql/001-loja.sql
              psql -v ON_ERROR_STOP=1 -1 -v loja="$LOJA" -v embalador="$EMBALADOR" -v medidor="$MEDIDOR" -f /sql/papeis.sql
          env:
            - { name: PGUSER, valueFrom: { secretKeyRef: { name: banco-dono, key: BANCO_USUARIO } } }
            - { name: PGPASSWORD, valueFrom: { secretKeyRef: { name: banco-dono, key: BANCO_SENHA } } }
            - { name: LOJA, valueFrom: { secretKeyRef: { name: banco-loja, key: BANCO_SENHA } } }
            - { name: EMBALADOR, valueFrom: { secretKeyRef: { name: banco-embalador, key: BANCO_SENHA } } }
            - { name: MEDIDOR, valueFrom: { secretKeyRef: { name: banco-medidor, key: BANCO_SENHA } } }
          volumeMounts: [{ name: sql, mountPath: /sql }]
          resources: { requests: { cpu: 50m, memory: 32Mi }, limits: { memory: 64Mi } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
      volumes: [{ name: sql, configMap: { name: sql } }]
```

Um **Job** é um trabalho com fim: roda, termina e não volta. O `lock_timeout` é o detalhe de quem já se queimou. Mudar uma tabela pede uma trava, e uma trava parada na fila bloqueia **todas** as compras atrás dela. Três segundos sem conseguir? Desiste, e o Job tenta de novo depois.

Durante a troca, versão velha e nova usam a **mesma** tabela. Por isso a migração só acrescenta. Apagar uma coluna fica para a publicação seguinte, quando ninguém mais a lê.

`papeis.sql` também faz parte da segurança. O usuário da loja pode baixar o estoque e criar compras. Não pode mudar preço nem apagar nada.

## O roteiro

```bash publicar.sh
#!/usr/bin/env bash
# Uso: ./publicar.sh <ambiente> <versão>. Banco primeiro, programa depois, volta se não der certo.
set -euo pipefail
cd "$(dirname "$0")"
ambiente=${1:?qual ambiente?} versao=${2:?qual versão?} pasta=piao/ambientes/$1
antes=$(kubectl get deployment loja -n piao -o jsonpath='{.spec.template.spec.containers[0].image}' 2>/dev/null || true)
marcar() { sed -i -E "s|(name: piao/loja, newTag: )\"[^\"]*\"|\1\"$1\"|" "$pasta/kustomization.yaml"; }
aplicar() { kubectl kustomize "$pasta" | kubectl apply --server-side --field-manager=publicar -f - "$@" >/dev/null; }

marcar "$versao"
kubectl apply --server-side --field-manager=publicar -f piao/base/namespace.yaml >/dev/null
kubectl delete job migrar -n piao --ignore-not-found >/dev/null # um Job terminado não aceita mudança
# Tudo, menos os programas: rede, senhas, banco e a migração
aplicar -l 'app.kubernetes.io/component!=programa'
kubectl wait job/migrar -n piao --for=condition=Complete --timeout=120s
aplicar
if kubectl rollout status deployment/loja -n piao --timeout=90s; then echo "no ar: $versao"; exit; fi

echo "a versão $versao não ficou pronta. Voltando para ${antes##*:}" >&2
marcar "${antes##*:}"; aplicar
kubectl rollout status deployment/loja -n piao --timeout=90s
exit 1
```

**Uma publicação**

```fluxo
Marca a versão nova no arquivo do ambiente
Aplica o que não é programa: senhas, muros, banco e o Job
Espera a migração terminar com sucesso
Aplica os programas
Uma cópia nova liga e prova que está pronta
Uma antiga espera 5 s, termina o que fazia e sai
Repete, até trocar todas
```

O `apply` roda no servidor (`--server-side`) e **sem** forçar. Se alguém mexeu num campo à mão, o Kubernetes acusa o conflito, e o roteiro para. É melhor descobrir ali do que apagar em silêncio o remendo de um colega.

## Uma versão que não existe

Erre a versão de propósito:

```bash
./publicar.sh laboratorio 1.0-errada
```

A cópia nova nunca liga, porque não há imagem com esse nome. As antigas continuam todas de pé, porque `maxUnavailable` é zero. Depois de um minuto o roteiro devolve o número anterior ao arquivo e termina com erro. No [teste](/conceitos/promocao-com-kubernetes-testes-e-entrega), o site respondeu o tempo todo.

## Medido

Trocamos de versão com 300 pedidos por segundo entrando:

| | Comum | Projeto |
| --- | --- | --- |
| Pedidos perdidos, em 18 mil | 1.156 e 246 | 12, 0, 0 e 0 |
| p99 | 5 s e 2,3 s | 8 a 18 ms |
| Tempo da publicação | 1 s | 9 a 23 s |

O jeito comum “termina” em um segundo porque não espera nada: ele declara as cópias novas prontas antes de elas atenderem, e manda embora as antigas. O projeto demora dez vezes mais. É o preço de conferir, e quem paga é o roteiro, e não o cliente.

Na primeira das quatro trocas do projeto, doze compras falharam no mesmo segundo. Repetimos com os registros abertos e não aconteceu de novo. Não sabemos o motivo.

> [!nao] Trocar a imagem com `kubectl set image` e seguir a vida
>
> Funciona, e na próxima vez que alguém aplicar os arquivos a versão **antiga** volta, sem aviso. O número da versão mora no arquivo. O cluster só o obedece.

> [!atencao] Isto ainda é uma pessoa rodando um script
>
> O roteiro serve a um time pequeno. O passo seguinte é ninguém ter a chave do cluster: um programa lê o Git e publica. É o assunto da trilha de [Argo CD](/tecnologias/argocd).
