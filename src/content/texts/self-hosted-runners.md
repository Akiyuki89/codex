> [!definicao]
>
> Um **runner próprio** (*self-hosted*) é uma máquina sua com um programa que pergunta ao GitHub: “**há trabalho para mim?**”

> [!analogia] Cozinha própria
>
> A cozinha alugada chega limpa todo dia. A **sua** tem o forno que você quer e fica perto da despensa, mas a louça, o gás e a tranca da porta são problema seu.

```animacao
cozinha-propria
```

## Quando compensa

| Motivo | Alternativa antes de decidir |
| --- | --- |
| Acessar um banco na rede privada | Rede privada dos runners maiores, ou OIDC |
| GPU ou processador especial | Runners maiores do GitHub |
| Volume enorme de minutos | Cache e menos execuções |
| Regra da empresa | – |

## Como usar

```yaml
jobs:
  build:
    runs-on: [self-hosted, linux, x64]
    steps:
      - uses: actions/checkout@v7
```

A máquina **inicia** a conexão com o GitHub. Você não precisa abrir porta de entrada.

> [!nao] Runner próprio em repositório público
>
> Qualquer pessoa abre um PR com um `run: curl …`, e o comando roda **dentro da sua rede**. Em repositório público, use os runners do GitHub.

> [!atencao] A sujeira fica
>
> Diferente da máquina do GitHub, a sua guarda arquivos, processos e credenciais do job anterior. Use runners **efêmeros**, registrados com `--ephemeral`: um job, e a máquina é destruída.

## No Kubernetes

O **Actions Runner Controller** (ARC) cria um pod para cada job e o apaga no fim:

```bash
helm install arc \
  --namespace arc-systems --create-namespace \
  oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set-controller
```

Depois, instale um *runner scale set* com o endereço do repositório e use o nome dele em `runs-on`.

| Cuidado | Por quê |
| --- | --- |
| Rede separada da produção | Um job invadido não alcança o banco |
| Nada de credencial fixa na máquina | O próximo job a leria |
| Grupos de runners | Só os repositórios certos usam |
| Atualização automática | Versões antigas param de receber jobs |
