> [!definicao]
>
> Um **contêiner** é um processo comum, isolado por recursos do Linux. Proteger é **diminuir** o que ele pode fazer, para que uma falha na aplicação não vire uma falha no servidor.

> [!analogia] A barraca do acampamento
>
> No acampamento, cada família dorme na sua **barraca**. A parede é de pano: separa, e não é um muro. Então, combine: **facão** e **gás** ficam com o monitor, e não dentro da barraca. Cada um leva só a sua **mochila**. Barracas que não se conhecem ficam com **um caminho no meio**. E ninguém dorme com a **chave do portão** do camping pendurada no zíper.

```animacao
barraca-do-acampamento-cy
```

## O mesmo programa, com e sem poderes

Rodamos a mesma imagem duas vezes. Na primeira, do jeito comum. Na segunda:

```bash
docker run --rm --user 10001:10001 --cap-drop ALL \
  --security-opt no-new-privileges --read-only --tmpfs /tmp \
  --pids-limit 100 --memory 128m python:3-alpine sh -c '...'
```

O que cada um mostrou por dentro:

| | Comum | Endurecido |
| --- | --- | --- |
| Usuário | **0**, o root | 10001 |
| Capacidades (`CapEff`) | `00000000a80425fb` | `0000000000000000` |
| `NoNewPrivs` | 0 | 1 |
| Filtro seccomp | ligado | ligado |
| Gravar em `/` | **gravou** | `Read-only file system` |

O número `a80425fb` representa 14 poderes de administrador, como trocar o dono de arquivos. O programa de teste não precisava de **nenhum**.

## O mesmo no Kubernetes

```yaml deployment.yaml
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: portal
      image: registro.example/portal@sha256:<resumo da imagem>
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      resources:
        limits: { memory: 256Mi }
```

A primeira linha é a mais esquecida. Sem ela, todo contêiner recebe uma credencial para falar com o cluster, mesmo sem usar.

Para que ninguém esqueça, aplique a regra ao **namespace**. O perfil restrito recusa quem não segue. Estes dois exemplos não foram aplicados em um cluster para este artigo; eles seguem a [documentação oficial](https://kubernetes.io/docs/concepts/security/pod-security-standards/):

```yaml namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: portal
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/warn: restricted
```

Comece com `warn` nos ambientes existentes, veja quem reclama e só então ligue `enforce`.

## As quatro camadas

| Camada | Perguntas |
| --- | --- |
| **Imagem** | Pequena? Atualizada? De origem conhecida? Sem segredos? |
| **Contêiner** | Sem root, sem poderes, com limites? |
| **Rede** | [NetworkPolicy](/conceitos/networkpolicy) nega por padrão? |
| **Cluster** | [RBAC](/conceitos/rbac-no-kubernetes) mínimo? Painel fora da internet? Auditoria ligada? |

## O que nunca fazer sem um motivo escrito

- [ ] `--privileged`
- [ ] Montar `/var/run/docker.sock`: quem fala com ele **é** o administrador do servidor
- [ ] Montar `/` ou `/etc` do servidor
- [ ] Usar a rede do servidor
- [ ] Dar `cluster-admin` a uma aplicação

Se uma ferramenta pede um desses, pergunte por quê. Às vezes há motivo, como em agentes de segurança. Aí ela merece vigilância à parte.

> [!nao] Pôr no grupo docker para “não precisar de sudo”
>
> Quem está nesse grupo consegue virar administrador da máquina. É conveniente no seu notebook, e errado em um servidor dividido. Use o modo **sem root**, ou `sudo` com registro.

> [!atencao] A parede é de pano mesmo
>
> Contêineres dividem o núcleo do sistema, e uma falha nele atravessa a parede. Mantenha o servidor atualizado. Para código de gente em quem você não confia, use [máquinas virtuais](/conceitos/containers-ou-maquinas-virtuais) ou ambientes com isolamento extra.
