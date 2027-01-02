> [!definicao]
>
> A [imagem](/conceitos/camadas-de-imagem) é o que viaja do seu computador até a AWS. O tamanho dela decide quanto tempo uma tarefa nova leva para ligar. O conteúdo decide quantas falhas você herda. E o **processador** para o qual foi feita decide o preço. Este artigo cuida dos três, pelo lado da AWS. A parte do Dockerfile em si está em [boas práticas](/conceitos/boas-praticas-de-dockerfile).

> [!analogia] A mala de mão
>
> Quem viaja com três malas espera na esteira. Com **mala de mão**, desce do avião e vai embora. Ajuda fazer a lista do que se usa de verdade, e deixar o ferro de passar em casa. Jogar o ferro fora **no aeroporto** não conta: ele já pesou no voo. E leve o adaptador certo, porque a tomada de lá é **outra**.

```animacao
mala-de-mao-aws
```

## Peso que não aparece

Duas imagens do mesmo programa. Na primeira, as ferramentas são apagadas no fim. Na segunda, ficaram em outro estágio:

```dockerfile Dockerfile.pesada
FROM alpine:3
RUN dd if=/dev/urandom of=/tmp/ferramentas bs=1M count=60 2>/dev/null
COPY loja.sh /loja.sh
RUN rm /tmp/ferramentas
CMD ["/loja.sh"]
```

```dockerfile Dockerfile.leve
FROM alpine:3 AS obra
RUN dd if=/dev/urandom of=/tmp/ferramentas bs=1M count=60 2>/dev/null
COPY loja.sh /loja.sh

FROM alpine:3
COPY --from=obra --chown=10001:10001 /loja.sh /loja.sh
USER 10001
CMD ["/loja.sh"]
```

```text Tamanho das duas, medido aqui
leve 12.9MB
pesada 139MB
```

O Docker soma aqui a versão aberta e a compactada das camadas. Pela rede, a diferença é de uns 60 MB, o peso das ferramentas.

O `rm` só **esconde** o arquivo: cada linha é uma [camada](/conceitos/camadas-de-imagem), e a de baixo viaja junto. Se o arquivo apagado era uma senha, ela também viajou, e pode ser lida.

Rodando a leve com o disco travado, e a pesada do jeito comum:

```text saída
pesada:
rodando como usuário 0, em x86_64
consegui escrever no disco
leve:
rodando como usuário 10001, em x86_64
disco travado: não escrevo
```

O usuário zero é o **root**. Nenhum programa de loja precisa dele.

## Por que o tamanho importa na AWS

| Onde | O que acontece |
| --- | --- |
| Fargate | Cada tarefa baixa a imagem **inteira**, sem cópia guardada. A exceção é a imagem com índice SOCI, lida aos poucos. Vale a pena acima de 250 MB compactados |
| EC2, Managed Instances, EKS | A máquina guarda as camadas. Só a primeira vez é lenta |
| Lambda com imagem | Carrega em blocos, conforme o uso. O limite é 10 GB |
| ECR | Cobra por gigabyte guardado. Dentro da região, baixar é de graça |
| NAT | Sem endpoint do ECR e do S3, a imagem passa por ele, e **paga** |

O último ponto em números: uma imagem de 1,2 GB, baixada 200 vezes por dia por tarefas em sub-rede privada, e depois a mesma com 120 MB:

```text Com 1,2 GB
NAT Gateway, tráfego  7.200 GB  US$    669,60
---------------------------------------------
Total do mês                    US$    669,60
```

```text Com 120 MB
NAT Gateway, tráfego  720 GB  US$     66,96
-------------------------------------------
Total do mês                  US$     66,96
```

Com os [endpoints](/conceitos/gateway-endpoints-na-aws) do S3 e do ECR, a maior parte disso some. As camadas ficam no S3, e o endpoint do S3 é gratuito. Preços de São Paulo em 1º de janeiro de 2027.

## ARM: um quinto a menos

```text Dez tarefas de 1 vCPU e 2 GB em x86
Fargate, CPU (x86)      7.300 vCPU-hora  US$    508,08
Fargate, memória (x86)   14.600 GB-hora  US$    110,96
------------------------------------------------------
Total do mês                             US$    619,04
```

```text As mesmas em ARM
Fargate, CPU (ARM)      7.300 vCPU-hora  US$    406,61
Fargate, memória (ARM)   14.600 GB-hora  US$     89,35
------------------------------------------------------
Total do mês                             US$    495,96
```

A imagem precisa ser feita para ele. `docker buildx` faz as duas de uma vez, sob a **mesma etiqueta**:

```bash
docker buildx build --platform linux/amd64,linux/arm64 \
  -t 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.5.0 --push .
```

O que vai para o [ECR](/conceitos/enviar-e-baixar-imagens-no-ecr) é um **índice** com duas imagens. Cada máquina baixa a sua. Montar para o processador do outro é lento, porque ele é imitado. No GitHub Actions, use uma máquina ARM de verdade, `ubuntu-24.04-arm`.

Na task definition:

```json api.json
{
  "family": "quitanda-api",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "512",
  "memory": "1024",
  "runtimePlatform": { "cpuArchitecture": "ARM64", "operatingSystemFamily": "LINUX" },
  "volumes": [{ "name": "temporario" }],
  "containerDefinitions": [
    {
      "name": "api",
      "image": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/api:1.5.0",
      "essential": true,
      "user": "10001",
      "readonlyRootFilesystem": true,
      "linuxParameters": { "capabilities": { "drop": ["ALL"] } },
      "mountPoints": [{ "sourceVolume": "temporario", "containerPath": "/tmp" }]
    }
  ]
}
```

```bash registrar.sh
aws ecs register-task-definition --cli-input-json file://api.json --output text \
  --query 'taskDefinition.[runtimePlatform.cpuArchitecture,containerDefinitions[0].readonlyRootFilesystem]'
```

```text saída, de um emulador
ARM64	True
```

O volume em `/tmp` existe porque quase todo programa escreve ali, e o resto do disco está travado. Com isso, o [ECS Exec](/conceitos/entrar-no-conteiner-com-ecs-exec) deixa de funcionar: é uma troca consciente.

## Os erros de processador

| O que se vê | Onde | Causa |
| --- | --- | --- |
| `exec format error` | Registro do contêiner | A imagem é de um processador, e a tarefa roda em outro |
| O ECS não acha na imagem uma versão para `linux/arm64` | Motivo da parada, ao baixar | A etiqueta só tem a versão x86 |
| Quebra ao carregar uma biblioteca | Registro | Um pacote nativo foi copiado pronto do seu computador |

O terceiro acontece com `COPY node_modules`. Instale **dentro** do Dockerfile, e ponha a pasta no `.dockerignore`. Quem tem um Mac novo monta ARM sem perceber, e o erro aparece ao publicar em x86.

## Menos peças, menos falhas

```ramos
Qual base?
Go ou Rust, um arquivo só -> scratch ou distroless static
Node, Python, Java -> A variante slim, ou distroless
Preciso de terminal para investigar -> slim. Distroless não tem
Quero a menor com gerenciador de pacotes -> Alpine, testando as bibliotecas nativas
```

O Alpine usa outra biblioteca básica, a *musl*. Pacotes prontos de Python às vezes não servem, e são compilados na hora, o que demora.

Três cuidados que são da AWS:

- **Resumo no lugar de etiqueta**: `api@sha256:…` é sempre a mesma imagem. No ECR, ligue as etiquetas imutáveis.
- **Exame contínuo**: o [Inspector](/conceitos/analise-de-vulnerabilidades-e-limpeza-no-ecr) avisa quando surge uma falha nova em imagem velha.
- **Remontar todo mês**: a correção do sistema só entra quando você monta de novo, mesmo sem mudar o código.

> [!nao] Meça antes
>
> Se a tarefa leva 50 segundos para ligar, veja quanto é imagem. O `describe-tasks` traz `pullStartedAt` e `pullStoppedAt`. Às vezes o lento é o programa.

> [!atencao] Teste em ARM antes de trocar tudo
>
> A maioria dos programas em Node, Python, Java e Go roda igual. O que falha é pacote nativo sem versão ARM e agente de monitoramento antigo. Ponha uma tarefa ARM junto das outras por uma semana, com a mesma etiqueta dupla, e compare.
