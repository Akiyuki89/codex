> [!definicao]
>
> O **Kubernetes** é um sistema que mantém programas rodando em várias máquinas. Você escreve um arquivo dizendo o que **quer**, por exemplo “duas cópias desta imagem”, e ele trabalha para que seja verdade o tempo todo.

> [!analogia] O contrato com a agência
>
> “Quero **sempre** dois garçons, das dez às dez.” A Lia não escolhe quem vem nem anota telefones. Se um passa mal, a agência manda outro. Se ela muda para três, chega mais um. O contrato também diz o que cada um precisa: uma bandeja, um avental, vinte minutos para se arrumar **antes** de reclamarem dele. Sem essa última linha, a agência troca de garçom de dez em dez minutos, e nenhum chega a servir.

```animacao
contrato-com-a-agencia-java
```

## O arquivo

```yaml cantina.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cantina
spec:
  replicas: 2
  selector:
    matchLabels: { app: cantina }
  strategy:
    rollingUpdate:
      maxUnavailable: 0        # nunca menos cópias que o combinado
      maxSurge: 1              # abre uma nova antes de fechar a velha
  template:
    metadata:
      labels: { app: cantina }
    spec:
      terminationGracePeriodSeconds: 40
      containers:
        - name: cantina
          image: ghcr.io/cantina/cantina:1
          ports:
            - containerPort: 8080
          env:
            - name: VERSAO
              value: "1"
            - name: JAVA_TOOL_OPTIONS
              value: "-XX:MaxRAMPercentage=70"
          resources:
            requests: { cpu: 250m, memory: 384Mi }
            limits: { memory: 384Mi }
          startupProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            periodSeconds: 2
            failureThreshold: 30
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            periodSeconds: 3
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            periodSeconds: 10
          lifecycle:
            preStop:
              sleep: { seconds: 5 }
---
apiVersion: v1
kind: Service
metadata:
  name: cantina
spec:
  selector: { app: cantina }
  ports:
    - port: 80
      targetPort: 8080
```

## O que é próprio do Java

**A sonda de partida.** O programa leva alguns segundos para abrir, e mais ainda com pouca CPU. Sem ela, a sonda de “está vivo?” começa cedo demais, conclui que travou e mata. Aqui, ele tem até 60 segundos (30 tentativas, a cada 2). Só depois as outras duas começam.

**As três perguntas:**

| Sonda | Pergunta | Se não |
| --- | --- | --- |
| `startupProbe` | Já terminou de abrir? | Espera; se passar do prazo, reinicia |
| `readinessProbe` | Pode receber gente? | Tira da fila, sem matar |
| `livenessProbe` | Travou? | Reinicia |

As duas últimas usam os endereços do [Actuator](/conceitos/actuator-saude-da-aplicacao).

**Memória.** Pedido (`requests`) e limite (`limits`) **iguais**: a JVM pega memória e raramente devolve, então contar com sobra dos vizinhos é arriscado. O heap fica com uma parte, por `MaxRAMPercentage`.

**CPU.** Há um pedido, e **não** há limite. Na partida, a JVM precisa de um empurrão, e o limite a freia. Se a sua empresa exige limite, dê pelo menos 1 ou 2 núcleos.

## Subir

```bash
kubectl apply -f cantina.yaml
```

```text saída
NAME      READY   UP-TO-DATE   AVAILABLE   AGE
cantina   2/2     2            2           87s

NAME                       READY   STATUS    RESTARTS   AGE
cantina-8556fd966f-wh2pr   1/1     Running   0          59s
cantina-8556fd966f-wm5r9   1/1     Running   0          62s

NAME      TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
cantina   ClusterIP   10.96.36.242   <none>        80/TCP    87s
```

O `Service` é o endereço fixo. Outros serviços chamam `http://cantina`, sem saber quantas cópias existem.

Apaguei uma das duas de propósito. Seis segundos depois:

```text saída
NAME                       READY   STATUS    RESTARTS   AGE
cantina-8556fd966f-7rr5k   1/1     Running   0          6s
cantina-8556fd966f-wm5r9   1/1     Running   0          68s
```

Uma com 6 segundos de idade. Ninguém a pediu: o combinado eram duas.

## Quando não sobe

Mudei a memória para 96 MB. É pouco para um Spring Boot:

```text saída
NAME                        READY   STATUS             RESTARTS     AGE
apertada-7479878cbd-kc2dl   0/1     CrashLoopBackOff   3 (4s ago)   46s
    Last State:     Terminated
      Reason:       OOMKilled
      Exit Code:    137
      Started:      Tue, 29 Dec 2026 10:53:57 -0300
      Finished:     Tue, 29 Dec 2026 10:53:58 -0300
```

`OOMKilled`, com o código 137: passou do limite. Ele tenta de novo, cada vez com um intervalo maior (`CrashLoopBackOff`). O roteiro de investigação:

```bash
kubectl get pods                       # o estado
kubectl describe pod NOME              # o motivo, no fim
kubectl logs NOME --previous           # o que disse antes de morrer
```

## Configuração e segredos

- O que muda por ambiente vem de um `ConfigMap`
- Senha vem de um `Secret`, de preferência alimentado por um [cofre](/conceitos/segredos-fora-do-projeto-no-spring)
- O Spring Boot lê os dois como variáveis de ambiente: `SPRING_DATASOURCE_URL` vira `spring.datasource.url`

- [ ] Há uma sonda de partida, com prazo folgado
- [ ] Memória pedida e limite são iguais
- [ ] Existem pelo menos duas cópias
- [ ] Sei ler o motivo de uma cópia que não sobe

> [!nao] Talvez você não precise
>
> Para um ou dois serviços, uma plataforma que recebe a imagem e cuida do resto (Cloud Run, App Runner, um servidor com Docker) dá menos trabalho. O Kubernetes compensa com muitos serviços e gente para cuidar dele.

> [!atencao] Escalar pela memória
>
> Aumentar cópias quando a memória sobe não funciona com Java: o heap cresce até o máximo mesmo sem necessidade. Use CPU, tamanho de fila ou requisições por segundo.
