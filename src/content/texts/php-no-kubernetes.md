> [!definicao]
>
> O **Kubernetes** mantém programas rodando em um grupo de máquinas, a partir de arquivos que dizem o que você quer. Um **pod** é a menor unidade dele: um ou mais contêineres que vivem juntos e dividem a rede. Um **Deployment** cuida de manter várias cópias de um pod.

> [!analogia] O dueto
>
> A pianista e a cantora têm **um contrato só**: chegam juntas, dividem o palco, e uma escuta a outra a um metro de distância. Contratar mais uma apresentação é contratar outra dupla. Já o pessoal da montagem tem contrato próprio, e outro número de pessoas.

```animacao
dueto-php
```

## Por que os dois no mesmo pod

O Nginx precisa do FPM para quase tudo, e um para cada um resolve. No mesmo pod, eles conversam por `127.0.0.1`: rápido, e **a porta do FPM nunca fica exposta** no cluster.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: loja
spec:
  replicas: 2
  selector:
    matchLabels: { app: loja }
  strategy:
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    metadata:
      labels: { app: loja }
    spec:
      volumes:
        - name: site
          configMap: { name: loja-nginx }
      containers:
        - name: nginx
          image: ghcr.io/nino/loja-web:1
          ports: [{ containerPort: 8080 }]
          volumeMounts:
            - { name: site, mountPath: /etc/nginx/conf.d }
          readinessProbe:
            httpGet: { path: /saude, port: 8080 }
            periodSeconds: 3
          lifecycle:
            preStop: { sleep: { seconds: 5 } }
        - name: php
          image: ghcr.io/nino/loja-php:1
          env: [{ name: VERSAO, value: "1" }]
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          livenessProbe:
            tcpSocket: { port: 9000 }
            periodSeconds: 10
          lifecycle:
            preStop: { sleep: { seconds: 5 } }
```

O `ConfigMap` chamado `loja-nginx` guarda a configuração do Nginx, igual à do [Compose](/conceitos/conteiner-com-nginx-e-php-fpm), com `fastcgi_pass 127.0.0.1:9000`.

## O que é próprio do PHP

**A pergunta de saúde passa pelos dois.** `/saude` entra pelo Nginx e é respondida pelo PHP. Se um dos dois falhar, o pod sai da lista de quem atende. Não consulte o banco nessa página: um soluço do banco tiraria **todos** os pods de uma vez.

**Memória.** O limite do contêiner precisa cobrir todos os trabalhadores: `pm.max_children` vezes a memória de cada um, mais o OPcache. Passou, o sistema mata o processo.

**`preStop` de 5 segundos.** Quando um pod vai sair, o cluster leva um instante para parar de mandar visitas a ele. A espera cobre esse instante, nos dois contêineres.

## A fila

Um Deployment à parte, sem Nginx e com a mesma imagem:

```yaml
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: fila
          image: ghcr.io/nino/loja-php:1
          command: ["php", "trabalhador.php"]
```

O prazo de saída é maior, porque a tarefa precisa terminar. Vale o cuidado com o [sinal da imagem do FPM](/conceitos/filas-em-conteiner-php).

## No ar

Rodei em um cluster local, com o `kind`:

```bash
kubectl apply -f loja.yaml
kubectl get pods
```

```text saída
NAME                    READY   STATUS    RESTARTS   AGE
fila-675d889655-l5jxh   1/1     Running   0          2s
loja-567f48bf76-4d7sf   2/2     Running   0          2s
loja-567f48bf76-q28c9   2/2     Running   0          2s
```

`2/2` são os dois contêineres da dupla, prontos.

## Trocar a versão com gente dentro

Um cliente pedia a página dez vezes por segundo enquanto a versão 2 entrava. Contando as respostas:

```text saída
versão 1: 79 respostas
versão 2: 73 respostas
```

Nenhum erro. `maxUnavailable: 0` manda abrir a nova **antes** de fechar uma velha. Durante a troca, as duas atendem juntas: o banco e a sessão precisam servir às duas.

A volta é um comando:

```bash
kubectl rollout undo deployment/loja
```

## Onde vai cada coisa

| Coisa | Lugar |
| --- | --- |
| Configuração | `ConfigMap`, lida como variável |
| Senhas | `Secret`, de preferência vindo de um cofre |
| Arquivos enviados | armazenamento de objetos, como o S3 |
| Sessão e cache | Redis |
| Logs | saída padrão, em JSON |
| Migração | um `Job`, uma vez, antes da troca |
| Tarefa agendada | `CronJob`, ou um pod só com o agendador |

O disco do pod some com ele. Qualquer coisa gravada ali está perdida.

Não rode a migração quando o contêiner liga: com dez cópias, seriam dez tentativas ao mesmo tempo.

> [!nao] Talvez seja demais
>
> Um site com alguns milhares de visitas por dia vive bem em um servidor com Compose. O Kubernetes compensa com vários serviços, várias equipes e alguém que cuide dele. O trabalho de mantê-lo não é pequeno.

> [!atencao] O que fica
>
> A dupla no mesmo pod, a fila em separado, saúde pelos dois, migração em um Job. E nada que importe no disco.
