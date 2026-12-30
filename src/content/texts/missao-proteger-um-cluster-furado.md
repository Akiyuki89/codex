> [!definicao]
>
> Nesta **missão** você recebe os arquivos de um cluster inseguro, encontra os problemas, escreve **políticas** que os recusam e corrige até tudo passar. Funciona sem cluster: as ferramentas leem os arquivos.

> [!analogia] O barco comprado no leilão
>
> Barato, bonito e com água no porão. Dá para tirar a água com balde a noite inteira. Ou pôr o barco em terra, passar giz nas juntas, marcar **onde** entra, vedar, e só depois voltar à água. O giz fica: na próxima vistoria, ninguém procura de novo.

```animacao
barco-no-leilao
```

## O que chegou

```yaml furado.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: portal, namespace: escola }
spec:
  selector: { matchLabels: { app: portal } }
  template:
    metadata: { labels: { app: portal } }
    spec:
      containers:
        - name: portal
          image: registro.escola.example/portal:latest
          securityContext: { privileged: true }
          env: [{ name: SENHA_BANCO, value: "inventada-123" }]
          volumeMounts: [{ name: docker, mountPath: /var/run/docker.sock }]
      volumes:
        - name: docker
          hostPath: { path: /var/run/docker.sock }
```

Pare e conte. Quantos furos você acha antes de rolar a página?

## A ordem importa

| Furo | Quem alcança | Dano | Ordem |
| --- | --- | --- | --- |
| privilegiado e soquete montado | quem achar uma falha no portal | a máquina | **1** |
| senha no arquivo | quem lê o repositório | o banco | **2** |
| roda como root, com tudo gravável | idem ao 1 | facilita o resto | 3 |
| crachá da API montado | idem ao 1 | o cluster | 4 |
| rede livre | qualquer pod | o banco | 5 |
| `latest`, sem limites | ninguém, por enquanto | surpresas | 6 |

## Primeiro, as regras

Escrever a regra **antes** faz dela o teste do conserto. Três, no formato do [Kyverno](/conceitos/politica-como-codigo-com-opa-e-kyverno):

```yaml regras.yaml
apiVersion: policies.kyverno.io/v1
kind: ValidatingPolicy
metadata: { name: pod-sem-poder }
spec:
  validationActions: [Deny]
  matchConstraints:
    resourceRules:
      - { apiGroups: [apps], apiVersions: [v1], operations: [CREATE, UPDATE], resources: [deployments] }
  variables:
    - name: pod
      expression: object.spec.template.spec
    - name: caixas
      expression: object.spec.template.spec.containers
  validations:
    - expression: "variables.caixas.all(c, !c.?securityContext.?privileged.orValue(false))"
      message: "contêiner privilegiado: peça só a capacidade de que precisa"
    - expression: "variables.pod.?volumes.orValue([]).all(v, !has(v.hostPath))"
      message: "pasta da máquina montada: use um volume"
    - expression: "variables.pod.?securityContext.?runAsNonRoot.orValue(false) == true"
      message: "roda como root: ligue runAsNonRoot e use outro usuário"
    - expression: "variables.caixas.all(c, c.?securityContext.?allowPrivilegeEscalation.orValue(true) == false)"
      message: "pode ganhar poder: desligue allowPrivilegeEscalation"
    - expression: "variables.pod.?automountServiceAccountToken.orValue(true) == false"
      message: "crachá da API montado sem uso"
    - expression: "variables.caixas.all(c, c.?env.orValue([]).all(e, !(e.name.matches('(?i)senha|secret|token|password') && has(e.value))))"
      message: "senha escrita no arquivo: use secretKeyRef"
```

```bash
kyverno apply regras.yaml --resource furado.yaml
```

```text saída
Applying 1 policy rule(s) to 1 resource(s)...
policy pod-sem-poder -> resource escola/Deployment/portal failed:
1 - validation contêiner privilegiado: peça só a capacidade de que precisa
pass: 0, fail: 1, warn: 0, error: 0, skip: 0 
```

O programa para na primeira regra que falha de cada política. Para ver a lista inteira de uma vez, um laço por regra:

```text saída
RECUSA  contêiner privilegiado: peça só a capacidade de que precisa
RECUSA  pasta da máquina montada: use um volume
RECUSA  roda como root: ligue runAsNonRoot e use outro usuário
RECUSA  pode ganhar poder: desligue allowPrivilegeEscalation
RECUSA  crachá da API montado sem uso
RECUSA  senha escrita no arquivo: use secretKeyRef
6 recusas
```

Seis de seis.

## Agora, o conserto

```yaml corrigido.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: portal, namespace: escola }
spec:
  selector: { matchLabels: { app: portal } }
  template:
    metadata: { labels: { app: portal } }
    spec:
      automountServiceAccountToken: false
      hostUsers: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: portal
          image: registro.escola.example/portal@sha256:0000000000000000000000000000000000000000000000000000000000000000
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: [ALL] }
          env:
            - name: SENHA_BANCO
              valueFrom: { secretKeyRef: { name: portal-banco, key: senha } }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          volumeMounts: [{ name: temporario, mountPath: /tmp }]
      volumes:
        - { name: temporario, emptyDir: { sizeLimit: 64Mi } }
```

O resultado:

```text saída
passa   contêiner privilegiado: peça só a capacidade de que precisa
passa   pasta da máquina montada: use um volume
passa   roda como root: ligue runAsNonRoot e use outro usuário
passa   pode ganhar poder: desligue allowPrivilegeEscalation
passa   crachá da API montado sem uso
passa   senha escrita no arquivo: use secretKeyRef
0 recusas
```

E o soquete do Docker? Alguém o montou para que o portal mostrasse “quantos servidores estão no ar”. O portal pode perguntar isso ao monitoramento. A pergunta certa raramente é “como dar esse poder com segurança”, e sim “por que ele precisa?”.

A senha antiga estava no repositório. Mover para um *Secret* não basta: ela precisa ser **trocada**.

## A rede

Nega tudo no espaço, depois abre duas portas: a de entrada, e a do banco.

```yaml rede.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: nega-tudo, namespace: escola }
spec: { podSelector: {}, policyTypes: [Ingress, Egress] }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: portal, namespace: escola }
spec:
  podSelector: { matchLabels: { app: portal } }
  policyTypes: [Ingress, Egress]
  ingress:
    - from: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: entrada } } }]
      ports: [{ port: 8080 }]
  egress:
    - to: [{ podSelector: { matchLabels: { app: banco } } }]
      ports: [{ port: 5432 }]
    - to: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } } }]
      ports: [{ port: 53, protocol: UDP }, { port: 53, protocol: TCP }]
```

A última regra é o DNS. Quem esquece dela passa a tarde procurando por que “a rede parou”. E a política só vale se o plugin de rede do cluster a **aplicar**. Teste com um pod.

## O que ainda falta

Os arquivos ficaram bons. A lista de quem cuida:

- [ ] Rótulo `restricted` dos [padrões de segurança](/conceitos/pod-security-standards) no espaço, como segunda trava.
- [ ] As regras no cluster e **também** na esteira.
- [ ] Papéis da API: ninguém no `default`.
- [ ] Senha do banco trocada, e o histórico conferido.
- [ ] Os registros dos dias em que esteve aberto. Alguém entrou?
- [ ] [Detecção](/conceitos/detectar-em-tempo-real-com-falco) para shell e programa novo.
- [ ] Um teste: matar o pod e ver se ele volta saudável.

## Entregar

**O que a Marta recebe**

```fluxo
Uma frase: o que podia ter acontecido
Antes e depois: seis recusas, zero recusas
O que ainda falta, com data
O pedido: quem aprova exceções daqui em diante?
```

Desafio extra: acrescente uma sétima regra, a que exige limite de memória. Escreva o teste ruim, o teste bom, e rode.

> [!nao] Sem cluster
>
> As políticas foram avaliadas pelo programa de linha de comando do Kyverno, sobre arquivos. Nada foi aplicado em um cluster, e as regras de rede não foram testadas com tráfego. O endereço da imagem é inventado.

> [!atencao] Guarde os dois arquivos
>
> O `furado.yaml` é um ótimo teste para a esteira: se um dia ele **passar**, alguém desligou a regra.

## Fontes

- [Kubernetes: padrões de segurança de pods](https://kubernetes.io/docs/concepts/security/pod-security-standards/)
- [Kyverno: ValidatingPolicy](https://kyverno.io/docs/policy-types/validating-policy/)
- [Kubernetes: políticas de rede](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
