> [!definicao]
>
> **Fuga de contêiner** é quando um programa sai do isolamento e passa a agir na **máquina** que o hospeda. Como todos os contêineres dividem o mesmo núcleo do Linux, sair de um costuma significar alcançar todos.

> [!analogia] A piscina de bolinhas com rede
>
> A rede em volta segura as crianças muito bem. Até o pai amarrar uma **corda** da piscina ao balcão, “para puxar o brinquedo”. Outro dia tiraram um pedaço da rede, porque atrapalhava a foto. A criança que saiu não rasgou nada. Usou a corda.

```animacao
rede-da-piscina
```

## As seis portas

| Porta aberta | Por que alguém abriu | O que ela dá |
| --- | --- | --- |
| `--privileged` | “não funcionava sem” | quase tudo da máquina |
| `/var/run/docker.sock` montado | painel, esteira, monitor | mandar no Docker, que é root |
| pasta da máquina montada (`/`, `/etc`) | ler um registro | ler e mudar a máquina |
| processos ou rede da máquina | depurar | enxergar e alcançar os vizinhos |
| capacidade forte (`SYS_ADMIN`, `SYS_PTRACE`) | uma linha copiada da internet | mexer no núcleo |
| `seccomp` ou AppArmor desligados | idem | chamadas que o filtro barrava |

Nenhuma é uma falha do Docker. São opções, com aviso na documentação.

## Auditar

Três contêineres foram **criados** sem serem ligados, só para o exame. Dois têm portas abertas:

```py portas.py
import json
import sys

FORTES = {"SYS_ADMIN", "SYS_PTRACE", "SYS_MODULE", "DAC_READ_SEARCH", "NET_ADMIN", "ALL"}
SENSIVEL = ("/etc", "/root", "/proc", "/sys", "/var/lib/docker", "/home")
for c in json.load(open(sys.argv[1])):
    h, n = c["HostConfig"], []
    if h["Privileged"]:
        n.append("PRIVILEGIADO")
    for b in h["Binds"] or []:
        origem = b.split(":")[0]
        if "docker.sock" in origem:
            n.append("manda no Docker da máquina (o :ro não protege)")
        elif origem == "/" or origem.startswith(SENSIVEL):
            n.append(f"vê {origem} da máquina")
    n += [f"divide {k} com a máquina" for k, v in (("processos", h["PidMode"]), ("rede", h["NetworkMode"])) if v == "host"]
    n += [f"capacidade {x}" for x in h["CapAdd"] or [] if x.removeprefix("CAP_") in FORTES]
    n += [f"{o}" for o in h["SecurityOpt"] or [] if "unconfined" in o]
    avisos = [t for ok, t in ((c["Config"]["User"] not in ("", "0", "root"), "roda como root"), ("no-new-privileges" in str(h["SecurityOpt"]), "pode ganhar poder"), (h["Memory"], "sem limite de memória")) if not ok]
    print(f"{c['Name'][1:].removeprefix('codex-fuga-'):<9}{'; '.join(n) or 'nenhuma porta aberta'}")
    if avisos:
        print(" " * 9 + "(e: " + ", ".join(avisos) + ")")
```

O resultado:

```text saída
monitor  manda no Docker da máquina (o :ro não protege)
         (e: roda como root, pode ganhar poder, sem limite de memória)
legado   PRIVILEGIADO; vê /etc da máquina; divide processos com a máquina
         (e: roda como root, pode ganhar poder, sem limite de memória)
portal   nenhuma porta aberta
```

Para os seus: `docker inspect $(docker ps -q) > insp.json`.

O `:ro` engana muita gente. Montar o soquete como “só leitura” impede apagar o **arquivo** do soquete. As ordens continuam passando por ele.

## O que segura

Quem está dentro do `portal` encontra:

```bash
docker run --rm --user 101 --read-only --cap-drop ALL --security-opt no-new-privileges nginx:1.27-alpine \
  sh -c 'id -u; grep -E "CapEff|NoNewPrivs|Seccomp:" /proc/self/status; touch /teste'
```

```text saída
101
CapEff:	0000000000000000
NoNewPrivs:	1
Seccomp:	2
touch: /teste: Read-only file system
```

Zero capacidades, filtro de chamadas ligado, sem ganhar poder, sem escrever. Mesmo com uma falha no portal, sobra pouco com o que trabalhar.

A camada seguinte é o **usuário mapeado**: o root de dentro vira um usuário comum lá fora. No Docker, com o [modo sem root](/conceitos/docker-rootless) ou o `userns-remap`. No Kubernetes, `hostUsers: false`, estável desde a versão 1.36, de abril de 2026.

## E as falhas de verdade?

Existem. Em novembro de 2025, três falhas no **runc**, o programa que cria os contêineres, permitiam sair dele em certas condições (CVE-2025-31133, 52565 e 52881). A correção veio nas versões 1.2.8, 1.3.3 e 1.4.0-rc.3. Qual é a sua?

```bash
docker version --format '{{range .Server.Components}}{{.Name}} {{.Version}}{{"\n"}}{{end}}' | grep runc
```

```text saída
runc 1.3.6
```

Uma distribuição pode corrigir **sem** mudar o número. Confira o aviso dela.

- [ ] Docker, containerd, runc e núcleo na rotina de atualização.
- [ ] Código que você não conhece, em máquina virtual, e não em contêiner.
- [ ] Um serviço exposto e um banco importante não moram na mesma máquina.

## Quando algo pede poder

```ramos
“Só funciona privilegiado”
Precisa de uma capacidade só -> dê essa, e tire as outras
Precisa ler métricas da máquina -> monte só a pasta, sem escrita
Precisa criar contêineres -> um proxy que filtra as ordens, ou construtor sem root
Precisa de uma placa -> passe só o dispositivo
Ninguém sabe por quê -> tire e veja o que quebra, em teste
```

## Perceber

- processo de contêiner que aparece com pai **fora** dele;
- shell aberto em contêiner que nunca abre um;
- escrita em `/proc/sys`, `/sys` ou em pastas da máquina;
- contêiner novo, privilegiado, criado por **outro** contêiner;
- programa que surgiu depois da imagem.

O [Falco](/conceitos/detectar-em-tempo-real-com-falco) tem regras para esses casos.

Para ver uma fuga por dentro, com alvo feito para isso, procure as salas de contêineres do TryHackMe e do Hack The Box.

> [!nao] Portas abertas, e só isso
>
> Os contêineres com portas abertas foram criados, inspecionados e removidos **sem ligar**. Nenhuma fuga foi tentada, e o artigo não mostra como fazer.

> [!atencao] Procure o soquete
>
> De todas, é a porta mais comum em servidor pequeno: o painel bonito que mostra os contêineres. Se ele está exposto, com senha fraca, a máquina está exposta.

## Fontes

- [Docker: segurança](https://docs.docker.com/engine/security/)
- [CNCF: as falhas do runc de 2025](https://www.cncf.io/blog/2025/11/28/runc-container-breakout-vulnerabilities-a-technical-overview/)
- [Kubernetes: usuários mapeados estáveis](https://kubernetes.io/blog/2026/04/23/kubernetes-v1-36-userns-ga/)
