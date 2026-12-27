> [!definicao]
>
> O **Google Cloud** (também chamado de **GCP**) é a nuvem do Google: datacenters espalhados pelo mundo, ligados por uma rede própria, cujos recursos você **aluga pela internet** e paga pelo uso.

> [!analogia] O shopping
>
> Abrir uma loja na rua exige terreno, obra, segurança e gerador. No **shopping**, você aluga um espaço que já tem luz, limpeza, vigia e estacionamento.
>
> O Google Cloud é um shopping enorme. Dá para alugar um galpão vazio, um quiosque pronto ou só um balcão por uma hora. O que muda é quanta coisa já vem montada.

```animacao
loja-no-shopping
```

## O que muda em relação ao servidor próprio

| Servidor próprio | Google Cloud |
| --- | --- |
| Comprar leva semanas | Criar leva segundos ou minutos |
| Você paga tudo antes de usar | Você paga por segundo, por GB ou por requisição |
| Dimensiona para o pior dia do ano | Cresce na promoção e encolhe depois |
| Peça queimou? Você troca | Peça queimou? O serviço muda de máquina |
| O custo é fixo e conhecido | O custo é variável e precisa ser **vigiado** |

## Os quatro jeitos de alugar

| Modelo | Você recebe | Você cuida de | Exemplos |
| --- | --- | --- | --- |
| **IaaS** | O galpão com luz e água | Sistema operacional, correções, aplicação | Compute Engine, VPC |
| **PaaS** | A loja mobiliada | Seu código e seus dados | Cloud SQL, GKE |
| **Serverless** | O balcão que só cobra enquanto há cliente | Seu código | Cloud Run, Pub/Sub, BigQuery |
| **SaaS** | O serviço pronto | Só usar | Gmail, Google Workspace |

## O que o Google faz diferente

Quem vem de outra nuvem estranha três coisas, e as três são boas de saber cedo:

- **A rede é global.** Uma única [VPC](/conceitos/vpc-do-gcp) atravessa o mundo inteiro. Nas outras nuvens, cada região tem a sua.
- **Tudo mora em um projeto.** O [projeto](/conceitos/projetos-no-gcp) é a caixa que junta recursos, permissões e conta. Não existe recurso solto.
- **As APIs nascem desligadas.** Antes de usar um serviço, você o liga no projeto. O primeiro erro de todo iniciante é esquecer isso.

> [!dominio]
>
> O Kubernetes nasceu no Google, inspirado no Borg, o sistema interno que distribui os programas da empresa. O BigQuery nasceu do Dremel, e o Spanner, de um banco criado para os anúncios. Vários produtos do Google Cloud são versões abertas ao público de ferramentas de dentro de casa.

## Um mesmo site, três degraus

Pense na loja virtual que vai nos acompanhar por toda a trilha:

1. **Em uma VM (Compute Engine):** você instala o Node.js, configura o Nginx, renova o certificado e aplica as correções de segurança.
2. **No GKE (Kubernetes):** você descreve o que quer rodar, e o cluster mantém tudo de pé. Alguém do time precisa entender de Kubernetes.
3. **No Cloud Run (serverless):** você entrega um contêiner e recebe um endereço HTTPS. De madrugada, sem visitas, ele vai a **zero** instâncias.

O site é o mesmo. Muda quanto do trabalho fica com você.

```ramos
Por onde começar?
Um site, uma API ou um robô em contêiner -> Cloud Run
Dezenas de serviços e um time de plataforma -> GKE
Um programa que exige um sistema operacional próprio -> Compute Engine
Perguntas sobre muitos dados -> BigQuery
```

> [!sim] Comece pelo mais pronto
>
> Suba na complexidade quando o serviço pronto **impedir** algo concreto. Sair do Cloud Run para o GKE é um caminho tranquilo, porque os dois usam contêineres.

> [!nao] Copiar o servidor antigo e parar aí
>
> Levar a máquina do escritório para uma VM idêntica costuma sair **mais caro** que antes. A economia vem de usar o que já está pronto e desligar o que está parado.
