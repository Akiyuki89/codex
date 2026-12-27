> [!definicao]
>
> Há pelo menos cinco lugares para rodar um contêiner no Azure. A diferença é **quanto você controla** e **quanto trabalho leva junto**.

```animacao
degraus-de-controle
```

## O quadro

| | ACI | App Service | Container Apps | AKS |
| --- | --- | --- | --- | --- |
| Pensa em | Um contêiner | Um site | Vários serviços | Uma plataforma |
| Escala a zero | — | Não | **Sim** | Só com KEDA, por app |
| Troca gradual de versão | Não | Slots | Revisões | Com ferramentas |
| Acesso ao `kubectl` | Não | Não | Não | **Sim** |
| Trabalho de operar | Mínimo | Pouco | Pouco | **Bastante** |

## A decisão

```ramos
O que você tem?
Um site ou API, e só -> App Service
Vários serviços, filas e picos -> Container Apps
Uma função curta por evento -> Azure Functions
Operadores, Helm charts, GPU, malha de serviço -> AKS
Um time que já vive de Kubernetes -> AKS Automatic
Uma tarefa avulsa -> Container Instances
```

> [!analogia] Casa, apartamento ou hotel
>
> No **hotel** (Container Apps), você desfaz a mala e dorme. Na **casa própria** (AKS), pode derrubar parede, e o telhado que vaza é problema seu. Casa é ótima para quem **precisa** derrubar parede.

## A conta das pessoas

Um AKS de produção pede alguém que entenda de rede, atualização, segurança e observabilidade do Kubernetes. Se isso consome **um quarto** do tempo de uma pessoa, já custa mais que a diferença entre as faturas.

> [!nao] "Vamos de Kubernetes porque um dia vamos precisar"
>
> O dia talvez não chegue, e o trabalho começa hoje. O mesmo **contêiner** roda nos dois. Mudar de Container Apps para AKS depois é refazer a configuração, e não a aplicação.

> [!sim] Sinais de que chegou a hora do AKS
>
> Você precisa de um **operador** ou de um *Custom Resource*; quer DaemonSets; já tem dezenas de serviços e um time de plataforma; ou uma exigência de rede que o Container Apps não atende.
