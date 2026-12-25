| Ferramenta | O que faz | Troca o quê |
| --- | --- | --- |
| **Podman** | Roda containers, sem daemon | Docker CLI e Engine |
| **Buildah** | Constrói imagens, sem daemon | `docker build` |
| **Skopeo** | Copia e inspeciona no registry | `pull`, `tag`, `push` |
| **nerdctl** | CLI parecida, direto no containerd | Docker CLI |
| **Colima**, **Rancher Desktop** | Linux com containers no notebook | Docker Desktop |
| **containerd**, **CRI-O** | Executam para o Kubernetes | Não são para uso à mão |

## Podman

```bash
podman run -d --name web -p 8080:80 docker.io/library/nginx:alpine
podman ps
```

- **Sem daemon:** cada container é filho de quem o iniciou.
- **Sem root:** é o padrão, e não uma opção.
- **Pods:** agrupa containers como no Kubernetes.
- **systemd:** com os arquivos do *Quadlet*, um container vira um serviço.

> [!atencao] Parecido não é idêntico
>
> O nome curto `nginx` pode perguntar de qual registry vem. E o que depende do `docker.sock` precisa do socket compatível do Podman ligado.

## Skopeo: mexer sem baixar

```bash
skopeo inspect docker://docker.io/library/nginx:alpine
skopeo copy docker://origem.com/api:1.4.0 docker://destino.com/api:1.4.0
```

## Vale trocar?

> [!sim] Sim, se
>
> A empresa não quer pagar o Docker Desktop, a máquina é Red Hat, ou a regra é não ter um daemon como root.

> [!nao] Não, se
>
> Tudo funciona, e o motivo é "li que é mais moderno". O time inteiro vai reaprender os detalhes.
