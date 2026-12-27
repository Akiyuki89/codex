> [!definicao]
>
> O **Azure** é a nuvem da Microsoft: um conjunto de datacenters espalhados pelo mundo cujos recursos você **aluga pela internet**, pagando pelo que usa.

> [!analogia] Morar de aluguel
>
> Ter servidor próprio é **construir uma casa**: terreno, obra, telhado, encanador de madrugada. Usar a nuvem é **alugar**: você entra hoje, sai quando quiser, e o encanamento é problema do dono.
>
> O Azure é uma cidade inteira de imóveis para alugar, do terreno vazio ao hotel com café da manhã.

```animacao
terreno-ao-hotel
```

## O que muda na prática

| Servidor próprio | Azure |
| --- | --- |
| Comprar leva semanas | Criar leva minutos |
| Paga tudo antes de usar | Paga por hora, por GB ou por execução |
| Dimensiona para o pior dia do ano | Aumenta na Black Friday e diminui depois |
| Disco queimou? Você troca | Disco queimou? Ninguém nem avisa você |
| Você sabe o custo fixo | Você precisa **vigiar** o custo |

A última linha é a que pega iniciantes. A torneira é ótima, mas alguém tem de fechar.

## Os quatro jeitos de alugar

| Modelo | Você recebe | Você cuida de | Exemplos no Azure |
| --- | --- | --- | --- |
| **IaaS** | Um terreno com água e luz | Sistema operacional, atualizações, aplicação | Virtual Machines, discos, VNet |
| **PaaS** | Um apartamento mobiliado | Seu código e seus dados | App Service, Azure SQL Database, AKS |
| **Serverless** | Um quarto de hotel cobrado por noite dormida | Seu código | Azure Functions, Container Apps |
| **SaaS** | O café da manhã servido | Só usar | Microsoft 365, Dynamics 365 |

> [!dominio]
>
> O AKS (Kubernetes) fica no meio do caminho: a Microsoft cuida do cérebro do cluster, e você continua dono dos nós e do que roda neles. Os rótulos ajudam a conversar, mas a pergunta útil é sempre *quem conserta isso às 3 da manhã?*

## Um mesmo site, três degraus

Pense em uma loja virtual em Node.js:

1. **Em uma VM (IaaS):** você cria a máquina, instala o Node, configura o Nginx, renova o certificado, aplica correções de segurança e monta o plano para quando ela cair.
2. **No App Service (PaaS):** você envia o código. Certificado, reinício, correções e escala vêm prontos.
3. **No Container Apps (serverless):** você envia um contêiner. Se ninguém acessa de madrugada, ele pode ir a zero instâncias.

O site é o mesmo. O que muda é quanto do trabalho fica com você.

## Como escolher o degrau

```ramos
O que você precisa?
Só rodar um código quando algo acontece -> Azure Functions
Um site ou uma API sem cuidar de servidor -> App Service ou Container Apps
Dezenas de serviços e um time de plataforma -> AKS
Um programa que exige um sistema operacional específico -> Virtual Machine
```

> [!sim] Comece pelo mais pronto
>
> Suba de degrau na sofisticação só quando o serviço pronto **impedir** algo concreto. Migrar de App Service para AKS é comum. Descobrir que o AKS era exagero, depois de um ano pagando por ele, também.

> [!nao] Levar o servidor antigo igualzinho
>
> Copiar a máquina do escritório para uma VM e parar aí costuma sair **mais caro** que antes. A economia vem de usar os serviços prontos e de desligar o que está parado.

## Em uma frase

Nuvem não é "o computador de outra pessoa" com desconto. É trocar trabalho repetitivo por serviço pronto, e isso só compensa quando você deixa o serviço trabalhar.
