> [!definicao]
>
> **Canary** (canário) é liberar a versão nova para **uma parte** do tráfego, observar e aumentar **em degraus**, até chegar a todos.

> [!analogia] A ponte nova
>
> A cidade abre uma ponte. Ninguém libera cem caminhões no primeiro dia. Passa **um carro**. Engenheiros olham a estrutura. Depois uma faixa, depois duas. Se algo ranger, fecha-se a ponte e todos usam a antiga, que continua aberta ao lado. Só depois de tudo certo a velha é desmontada.

```animacao
ponte-nova-argocd
```

O nome vem das minas: o canário sentia o gás antes das pessoas. O conceito, sem esta ferramenta, está em [Canary no Kubernetes](/conceitos/canary-no-kubernetes).

## O Rollout com degraus

```yaml rollout.yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: vitrine
spec:
  replicas: 4
  selector:
    matchLabels:
      app: vitrine
  template:
    metadata:
      labels:
        app: vitrine
    spec:
      containers:
        - name: vitrine
          image: ghcr.io/stefanprodan/podinfo:7.0.0
          ports:
            - containerPort: 9898
          readinessProbe:
            httpGet:
              path: /readyz
              port: 9898
          resources:
            requests:
              cpu: 10m
              memory: 32Mi
  strategy:
    canary:
      steps:
        - setWeight: 25
        - pause: {}
        - setWeight: 50
        - pause:
            duration: 20s
        - setWeight: 75
        - pause:
            duration: 20s
```

Leia a lista `steps` como uma receita:

| Etapa | Faz |
| --- | --- |
| `setWeight: 25` | põe 25% na versão nova |
| `pause: {}` | para **até alguém liberar** |
| `setWeight: 50` | sobe para metade |
| `pause` com `duration: 20s` | espera e segue sozinho |
| fim da lista | 100% |

Vinte segundos é tempo de laboratório. De verdade, use minutos: o suficiente para os seus gráficos mostrarem um problema.

O Service é um só, e comum:

```yaml service.yaml
apiVersion: v1
kind: Service
metadata:
  name: vitrine
spec:
  selector:
    app: vitrine
  ports:
    - port: 80
      targetPort: 9898
```

## De onde vem a porcentagem

São 4 cópias. Com peso 25, ele deixa **1 nova e 3 antigas**. O Service sorteia entre as quatro, e a nova recebe perto de um quarto dos acessos.

```ramos
4 cópias, peso 25
Service vitrine -> cópia 7.0.0
Service vitrine -> cópia 7.0.0
Service vitrine -> cópia 7.0.0
Service vitrine -> cópia 7.1.0
```

Consequência: com 4 cópias, não existe 5%. O menor pedaço é 25%.

Para 1% com poucas cópias, é preciso alguém que divida o **tráfego**, e não as cópias: um roteador, como a [Gateway API](/conceitos/gateway-api), o Istio ou alguns controladores de Ingress. Ele entra no campo `trafficRouting`, com dois Services, um estável e um canário. Comece sem isso. Acrescente quando a conta das cópias não servir mais.

## Publicar a 7.1.0

Mude a imagem no Git, faça o push e olhe:

```bash
kubectl argo rollouts get rollout vitrine -n canario
```

Procure três coisas na resposta:

- `Status: Paused`, com a mensagem `CanaryPauseStep`. Ele chegou à primeira pausa e espera você.
- `Step: 1/6`. Uma das seis etapas foi cumprida.
- Dois grupos de cópias: um marcado `stable`, com três, e outro marcado `canary`, com uma.

Libere o próximo degrau:

```bash
kubectl argo rollouts promote vitrine -n canario
```

Agora são duas cópias de cada versão. Passados os 20 segundos, ele sobe sozinho para 75%, espera outra vez e termina. No fim, o grupo novo recebe a marca `stable`, e o antigo desce a zero.

Para pular o que falta, há `promote --full`. Use só para um conserto urgente que você já testou.

## Desistir

```bash
kubectl argo rollouts abort vitrine -n canario
```

As cópias novas saem e o tráfego volta para a versão estável. O Git ainda pede a versão nova, então **reverta o commit** também. Enquanto isso não acontece, o Rollout aparece como `Degraded`.

## Qual degrau, quanto tempo

- Comece pequeno: o primeiro degrau existe para o erro grosseiro.
- Espere o bastante para haver **acessos suficientes**. Com dez visitas por hora, 5% não diz nada.
- Três ou quatro degraus bastam.

> [!sim] Quando há muita gente acessando
>
> O canário precisa de volume para mostrar um erro. Um site com mil acessos por minuto responde em instantes.

> [!nao] Quando a nova quebra a conversa com a antiga
>
> As duas atendem juntas. Se uma grava um formato que a outra não lê, metade das pessoas vê erro. Nesse caso, prefira [blue/green](/conceitos/blue-green-com-argo-rollouts).

> [!atencao] A mesma pessoa vê as duas versões
>
> O sorteio é por acesso, e não por pessoa. Numa página nova, F5 na antiga, F5 na nova outra vez. Se isso incomoda, o roteador de tráfego pode escolher por cabeçalho ou *cookie*, e fixar cada pessoa num lado.
