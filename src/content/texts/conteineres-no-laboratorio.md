> [!definicao]
>
> Um [**contêiner**](/conceitos/conteineres) é um processo comum do Linux com uma cerca em volta: vê os seus próprios arquivos, processos e rede. No laboratório, ele sobe um serviço em segundos e some sem deixar rastro. A diferença para a [máquina virtual](/conceitos/o-que-e-uma-maquina-virtual) é que o **núcleo é compartilhado**.

> [!analogia] A república de estudantes
>
> Em uma **república**, cada um tem o seu quarto, com chave. A **cozinha** é uma só. É mais barato e mais rápido do que alugar um apartamento, e funciona bem entre gente conhecida. Mas, se alguém põe fogo na cozinha, o problema é da casa inteira. Para um hóspede em que você **não confia**, melhor um apartamento separado.

```animacao
republica-de-estudantes-cy
```

## A mesma cozinha

```bash
uname -r                                       # no anfitrião
docker run --rm nginx:alpine uname -r          # no contêiner
```

```text
6.18.58.1-microsoft-standard-WSL2
6.18.58.1-microsoft-standard-WSL2
```

É o **mesmo** núcleo. Na VM deste módulo, o número era outro. Uma falha grave no núcleo, explorada de dentro de um contêiner, atinge o anfitrião.

| Situação | Use |
| --- | --- |
| Aplicação web de treino, conhecida | Contêiner em rede interna |
| Banco, coletor de logs, sensor | Contêiner |
| Windows, ou um sistema inteiro | VM |
| Arquivo suspeito, programa desconhecido | VM isolada, ou um serviço de análise |

## Uma rede sem saída

```bash
docker network create --internal --subnet 10.66.10.0/24 estudos
docker network inspect estudos -f 'interna: {{.Internal}}'
```

```text
interna: true
```

Colocamos um contêiner nela e outro em uma rede comum. Mesma imagem, mesmos testes:

```text rede comum
default via 10.66.20.1 dev eth0
10.66.20.0/24 dev eth0 scope link  src 10.66.20.2
https://example.com → 200
```

```text rede interna
10.66.10.0/24 dev eth0 scope link  src 10.66.10.3
curl: (6) Could not resolve host: example.com
curl: (7) Failed to connect to 1.1.1.1:80 after 0 ms: Could not connect to server
```

Sem a linha `default`, não há para onde ir. E o contêiner da rede comum também não chegou ao da rede interna: `Connection timed out`. As duas redes não se falam.

## Loopback ou o mundo

O endereço em que um serviço **escuta** decide quem o alcança. Subimos o mesmo programa duas vezes:

```text ss -tln
State  Local Address:Port
LISTEN     127.0.0.1:8001
LISTEN       0.0.0.0:8002
```

De outra máquina da mesma rede:

```text
8001   Failed to connect: Could not connect to server
8002   200
```

`127.0.0.1` é “só eu”. `0.0.0.0` é “qualquer um que me alcance”. No Docker, `-p 3000:3000` publica em **todos** os endereços. Escreva sempre `-p 127.0.0.1:3000:3000`.

## Apertar o cinto

```bash
docker run -d --name alvo --network estudos \
  --memory 512m --cpus 1 --pids-limit 200 \
  --cap-drop ALL --security-opt no-new-privileges \
  bkimminich/juice-shop
```

O efeito aparece no próprio processo. `CapEff` são os poderes especiais que ele tem:

```text /proc/self/status
contêiner comum     CapEff: 00000000a80425fb   NoNewPrivs: 0
contêiner apertado  CapEff: 0000000000000000   NoNewPrivs: 1
```

- [ ] Rede `--internal`, e nenhuma porta publicada pelo alvo
- [ ] Limite de memória, CPU e processos
- [ ] Nenhuma pasta sua montada dentro dele
- [ ] Imagem do projeto oficial

> [!nao] --privileged “porque deu erro”
>
> Essa opção tira quase toda a cerca. Montar o [`docker.sock`](/conceitos/docker-sock) é parecido: quem fala com ele manda no Docker inteiro. Nenhum alvo de treino precisa disso.

> [!atencao] Declare a sub-rede do laboratório
>
> O Docker sorteia endereços de uma reserva pequena. No nosso computador, com dezenas de projetos, ela acabou: `all predefined address pools have been fully subnetted`. A tentação é apagar redes às cegas. Com `--subnet`, o laboratório tem endereço fixo, não briga com os outros projetos, e você reconhece o `10.66.x.x` nos logs.
