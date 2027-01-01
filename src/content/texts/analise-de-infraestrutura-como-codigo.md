> [!definicao]
>
> **Infraestrutura como código** é descrever servidores, redes e contêineres em arquivos de texto. Se é texto, dá para **analisar antes de criar**. O SonarQube lê Dockerfile, manifestos do Kubernetes, Terraform, Ansible e fluxos do GitHub Actions, entre outros.

> [!analogia] A planta antes da obra
>
> Na planta, mudar uma porta de lugar custa uma **borracha**. Com a parede levantada, custa uma **marreta**. O engenheiro que confere a planta pega a porta do cofre abrindo para a rua enquanto ela ainda é um **risco de lápis**.

```animacao
planta-e-marreta-sonar
```

## Três arquivos, três descuidos

```dockerfile Dockerfile
FROM node:latest
COPY . /app
WORKDIR /app
RUN npm install
CMD ["node", "servidor.js"]
```

```yaml site.yaml
apiVersion: v1
kind: Pod
metadata:
  name: site
spec:
  containers:
    - name: site
      image: oficina/site
      securityContext:
        privileged: true
```

```hcl rede.tf
resource "aws_security_group" "site" {
  name = "site"
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
```

```text o que o servidor achou
Dockerfile:1  docker:S6596  MAINTAINABILITY MEDIUM
    Use a specific version tag for the image.
Dockerfile:1  docker:S6471  SECURITY LOW
    The "node" image runs with "root" as the default user. Make sure it is safe here.
Dockerfile:2  docker:S6470  SECURITY HIGH
    Copying recursively might inadvertently add sensitive data to the container. Make sure it is safe here.
rede.tf:7  terraform:S6321  SECURITY LOW
    Restrict IP addresses authorized to access administration services.
site.yaml:6  kubernetes:S6865  SECURITY MEDIUM, MAINTAINABILITY MEDIUM
    Bind this resource's automounted service account to RBAC or disable automounting.
site.yaml:7  kubernetes:S6892  RELIABILITY MEDIUM, MAINTAINABILITY MEDIUM
    Specify a CPU request for this container.
site.yaml:7  kubernetes:S6864  SECURITY MEDIUM, MAINTAINABILITY MEDIUM
    Specify a memory limit for this container.
site.yaml:7  kubernetes:S6873  RELIABILITY MEDIUM, MAINTAINABILITY MEDIUM
    Specify a memory request for this container.
site.yaml:7  kubernetes:S6897  RELIABILITY MEDIUM, MAINTAINABILITY MEDIUM
    Specify a storage request for this container.
site.yaml:8  kubernetes:S6596  MAINTAINABILITY MEDIUM
    Use a specific version tag for the image.
site.yaml:10  kubernetes:S6428  SECURITY MEDIUM
    Ensure that enabling privileged mode is safe here.
```

## O que cada aviso quer dizer

| Aviso | O perigo | O conserto |
| --- | --- | --- |
| Imagem com `latest`, ou sem versão | Amanhã ela é outra, e ninguém mudou nada | `node:24.12-alpine` |
| Contêiner rodando como administrador | Quem invade o programa ganha o contêiner inteiro | `USER node` |
| `COPY . ` inteiro | Leva junto `.env` e `.git` | `.dockerignore`, ou copie o que precisa |
| `privileged: true` | O contêiner manda na máquina | Tire a linha |
| Porta 22 aberta para `0.0.0.0/0` | O mundo inteiro pode tentar entrar | Só a rede de quem administra |

## Conserte o Dockerfile

```dockerfile Dockerfile
FROM node:24.12-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY src ./src
USER node
CMD ["node", "src/servidor.js"]
```

```text depois
no Dockerfile: 0
```

## Não esqueça de mandar os arquivos

O scanner analisa o que está em `sonar.sources`. Se ele aponta só para `src`, o `Dockerfile` da raiz fica de fora, e a tela não avisa:

```properties sonar-project.properties
sonar.projectKey=oficina
sonar.sources=src,Dockerfile,infra
```

```ramos
SonarQube ou uma ferramenta própria?
Quero tudo na mesma tela e no mesmo portão -> SonarQube
Uso Terraform a sério, com vários provedores -> Junte o tflint e um verificador de políticas
Quero saber se a IMAGEM tem falha conhecida -> Outro tipo de ferramenta: análise de imagem
Quero saber o que está rodando agora -> Nenhum dos dois: olhe o ambiente
```

> [!nao] Planta certa, casa torta
>
> O arquivo diz que a porta está fechada. Se alguém a abriu à mão no painel da nuvem, o arquivo continua bonito. Análise de arquivo não substitui conferir o ambiente.

> [!atencao] Lápis ou marreta
>
> Todo defeito de infraestrutura nasce como uma linha de texto. Apague na planta, e guarde a marreta.
