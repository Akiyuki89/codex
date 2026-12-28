> [!definicao]
>
> **Resistir a quedas** é combinar três coisas: cópias em lugares diferentes, prazos curtos para desistir de quem não responde e um plano para o que não pode ter cópia.

> [!analogia] A cordada de alpinistas
>
> Três alpinistas sobem presos à mesma corda. Um escorrega. Os outros dois **já estavam firmes**, cada um no seu ponto da rocha, e seguram. Se os três pisassem na mesma pedra solta, a corda não ajudaria ninguém.

```animacao
cordada-de-alpinistas-kubernetes
```

## Uma máquina some

O Kubernetes não vê a queda na hora. Uma máquina manda sinais de vida, e o silêncio pode ser só um engasgo. Foi isto que vimos ao puxar a tomada de uma delas:

| Segundos depois | O que aconteceu |
| --- | --- |
| 0 | A máquina some. O cluster ainda acha que está tudo bem |
| 47 a 53 | O cluster a declara perdida e tira as cópias dela da lista |
| Uns 80 | Vence a paciência de 30 segundos, e uma cópia nova é pedida |
| 81 a 84 | A cópia nova atende em outra máquina |

São dois problemas diferentes. **Repor** a cópia é com o Kubernetes, e o `tolerationSeconds: 30` no arquivo da loja encurta a espera de fábrica, que é de cinco minutos. **Proteger o cliente** enquanto isso é com o porteiro:

```yaml piao/base/rota.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: loja }
spec:
  parentRefs: [{ name: rua, namespace: entrada }]
  rules:
    - matches: [{ path: { type: PathPrefix, value: / } }]
      backendRefs: [{ name: loja, port: 80 }]
      timeouts: { request: 5s }
      retry: { attempts: 2, backoff: 50ms }
```

E, nas opções dele, que estão na [arquitetura](/conceitos/promocao-com-kubernetes-arquitetura):

| Opção | De fábrica | Aqui |
| --- | --- | --- |
| Prazo para abrir conexão | 30 s | 0,5 s |
| Prazo para a resposta começar | Nenhum | 1,5 s |
| Tentar em outra cópia | Não | Até 2 vezes |

Cada pedido que cai na cópia sumida espera pouco e **vai para outra**. O cliente recebe a página, um pouco mais tarde.

O porteiro só repete métodos que podem ser repetidos: `GET` e `PUT`. Um `POST` ele não toca, porque poderia comprar duas vezes. A nossa compra é um `PUT` com chave, e a repetição é inofensiva.

## O campo que derrubou a loja

A Gateway API tem um campo que parece feito para isto, o `timeouts.backendRequest`. Usamos na primeira versão, e a loja **piorou muito**: com 1.200 pedidos por segundo, uma em cada cinco respostas virou erro, e o p99 foi a 4 segundos.

Lendo o código do Traefik 3.8.3, achamos o motivo. Esse campo cria um jeito próprio de falar com a loja e deixa em branco o número de conexões guardadas para reuso. Em branco, valem **duas**. Com centenas de pedidos ao mesmo tempo, quase todos abriam uma conexão nova. O mesmo prazo, dado nas opções gerais do programa, reaproveita as conexões: p99 de 60 ms, no mesmo teste.

Não é um defeito do Kubernetes, e outra versão pode se comportar de outro jeito. Fica o método: **meça depois de cada linha**, inclusive das que parecem inofensivas.

## Manutenção combinada

Nem toda saída é acidente. Para atualizar uma máquina, você a esvazia com `kubectl drain`. O `PodDisruptionBudget` da loja diz: **uma cópia fora por vez**. E o `preStop` vale também aqui.

## Medido

Com 300 pedidos por segundo entrando, por dois minutos e meio na queda e um minuto na manutenção:

| | Comum | Projeto |
| --- | --- | --- |
| Máquina desligada da tomada: pedidos perdidos | 14.532 de 34.535 (42%) | 563 e 717 de 45 mil (1% e 2%) |
| Cópias de volta ao normal | Não voltaram em 130 s | 81 a 84 s |
| Máquina esvaziada com `drain`: perdidos | 109 | 0 |

O comum tinha duas cópias, sem nova tentativa: metade dos pedidos ia para uma máquina que não existia mais. E ele esperou os cinco minutos de fábrica para repor.

Uma das medidas saiu errada, e ensinou mais que as outras. Na primeira queda do projeto perdemos **4.230** pedidos, e não uns 600. O motivo estava na lista de cópias: duas das três moravam na **mesma máquina**. Tínhamos acabado de esvaziar outra, as cópias se mudaram, e **o Kubernetes não as espalha de volta** quando a máquina retorna. A máquina desligada levou dois terços da loja.

```bash
kubectl rollout restart deployment/loja -n piao   # depois de toda manutenção
kubectl get pods -n piao -l app=loja -o wide      # uma em cada máquina?
```

Com as três separadas, medimos os 563 e 717 da tabela.

## O banco cai

O banco é um só. É a parte honesta deste projeto: ele **não** resiste, ele **volta**.

```yaml piao/ambientes/laboratorio/banco.yaml
apiVersion: v1
kind: Service
metadata: { name: banco }
spec:
  clusterIP: None
  selector: { app: banco }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: banco }
spec:
  serviceName: banco
  selector: { matchLabels: { app: banco } }
  template:
    metadata: { labels: { app: banco } }
    spec:
      priorityClassName: venda
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 60
      securityContext: { runAsNonRoot: true, runAsUser: 70, fsGroup: 70, seccompProfile: { type: RuntimeDefault } }
      containers:
        - name: postgres
          image: postgres:17-alpine
          args: [-c, shared_buffers=48MB, -c, max_connections=90, -c, listen_addresses=*]
          ports: [{ containerPort: 5432 }]
          env:
            - { name: POSTGRES_DB, value: piao }
            - { name: POSTGRES_USER, valueFrom: { secretKeyRef: { name: banco-dono, key: BANCO_USUARIO } } }
            - { name: POSTGRES_PASSWORD, valueFrom: { secretKeyRef: { name: banco-dono, key: BANCO_SENHA } } }
            - { name: PGDATA, value: /dados/pg }
          readinessProbe: { exec: { command: [pg_isready, -h, 127.0.0.1, -d, piao] }, periodSeconds: 2 }
          resources: { requests: { cpu: 300m, memory: 128Mi }, limits: { memory: 256Mi } }
          securityContext: { allowPrivilegeEscalation: false, readOnlyRootFilesystem: true, capabilities: { drop: [ALL] } }
          volumeMounts: [{ name: dados, mountPath: /dados }, { name: rascunho, mountPath: /var/run/postgresql }, { name: rascunho, mountPath: /tmp }]
      volumes: [{ name: rascunho, emptyDir: { medium: Memory, sizeLimit: 16Mi } }]
  volumeClaimTemplates:
    - metadata: { name: dados }
      spec: { accessModes: [ReadWriteOnce], resources: { requests: { storage: 1Gi } } }
```

```ts loja/src/infra/postgres.ts
import pg from 'pg';
import { Recusa } from '../dominio/sacola.ts';
import type { Estoque, Fila } from '../aplicacao/portas.ts';
import { Ocupado } from './vagas.ts';

export const abrir = (conexoes: number) => new pg.Pool({
  host: process.env.BANCO_HOST,
  database: 'piao',
  user: process.env.BANCO_USUARIO,
  password: process.env.BANCO_SENHA,
  max: conexoes,
  idleTimeoutMillis: 0, // linha aberta fica aberta: abrir outra no pico sai caro
  connectionTimeoutMillis: 1000, // menos que o 1,5 s do porteiro: quem responde "volte já" é a loja
  query_timeout: 1000,
});

// Uma ida só ao banco: a trava do brinquedo mais disputado dura o mínimo.
const COMPRAR = `
WITH nova AS (
  INSERT INTO compras (chave, cliente, centavos) VALUES ($1, $2, $3)
  ON CONFLICT (chave) DO NOTHING RETURNING chave
), travados AS (
  SELECT b.id, p.quantidade
  FROM brinquedos b JOIN unnest($4::int[], $5::int[]) AS p(id, quantidade) USING (id)
  WHERE EXISTS (SELECT FROM nova)
  ORDER BY b.id FOR UPDATE OF b
), baixa AS (
  UPDATE brinquedos b SET resta = b.resta - t.quantidade
  FROM travados t WHERE b.id = t.id
)
SELECT EXISTS (SELECT FROM nova) AS nova`;

export function estoqueNoPostgres(banco: pg.Pool): Estoque {
  return {
    async catalogo() {
      return (await banco.query('SELECT id, nome, centavos, litros, resta FROM brinquedos ORDER BY id')).rows;
    },
    async comprar({ chave, cliente, total, itens }) {
      // Fila longa demais: melhor dizer "volte já" do que segurar o cliente até ele desistir.
      if (banco.waitingCount > 40) throw new Ocupado();
      try {
        const valores = [chave, cliente, total, itens.map((i) => i.id), itens.map((i) => i.quantidade)];
        const { rows } = await banco.query({ name: 'comprar', text: COMPRAR, values: valores });
        return rows[0].nova ? 'nova' : 'repetida';
      } catch (erro) {
        if ((erro as { code?: string }).code === '23514') throw new Recusa('esgotado');
        throw erro;
      }
    },
  };
}

export function filaNoPostgres(banco: pg.Pool): Fila {
  return {
    async pegar(quantas) {
      const { rows } = await banco.query(`
        UPDATE compras SET reservada_ate = now() + interval '20 seconds'
        WHERE chave IN (
          SELECT chave FROM compras
          WHERE embalada_em IS NULL AND reservada_ate < now()
          ORDER BY criada_em LIMIT $1 FOR UPDATE SKIP LOCKED
        ) RETURNING chave`, [quantas]);
      return rows.map((l) => l.chave);
    },
    async concluir(chave) {
      await banco.query('UPDATE compras SET embalada_em = now() WHERE chave = $1 AND embalada_em IS NULL', [chave]);
    },
  };
}
```

Apagamos o Pod do banco com 300 pedidos por segundo entrando, um décimo deles compras. Por uns cinco segundos, **114 compras** receberam “volte já”. Nenhuma página da vitrine falhou, nenhum cálculo de sacola falhou, e o p99 ficou em 8 ms.

O comando `COMPRAR` merece uma leitura calma. Numa ida só, ele registra a compra, trava os brinquedos **sempre na mesma ordem** e baixa o estoque. Travar em ordens diferentes faria dois clientes esperarem um pelo outro para sempre. Se faltar brinquedo, a regra `resta >= 0` da tabela recusa, e **tudo** é desfeito, inclusive o registro.

No [teste](/conceitos/promocao-com-kubernetes-testes-e-entrega), 300 pessoas disputaram 50 brinquedos. Saíram 50 compras e 250 “esgotado”.

> [!nao] Repetir tudo, muitas vezes, em todo lugar
>
> O navegador tenta três vezes, o porteiro três, a loja três: um clique vira **27** pedidos ao banco que já estava mal. Escolha **um** lugar para repetir, com poucas tentativas e uma pausa. Aqui é o porteiro, e um 503 não é repetido: quem disse “volte já” não quer ouvir a mesma pergunta em 50 ms.

> [!atencao] O que este laboratório não prova
>
> As quatro máquinas são contêineres no mesmo computador. Desligar uma imita uma queda, mas não a de um datacenter, e a rede entre elas é perfeita. O disco do banco está preso a uma máquina: se **ela** sumir, o banco espera ela voltar. E o porteiro é um só. Numa nuvem, o balanceador do provedor fica na frente de vários, e o banco vai para um [serviço com cópia em outra zona](/conceitos/banco-de-dados-no-kubernetes).
