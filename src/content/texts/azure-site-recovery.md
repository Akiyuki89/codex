> [!definicao]
>
> O **Azure Site Recovery** (ASR) replica VMs para outra região e, em um desastre, **sobe** todas lá, na ordem que você definiu.

> [!analogia] Dublê
>
> O dublê acompanha todas as cenas, com a mesma roupa e a mesma marca. Não aparece. Se o ator se machuca, ele **entra em cena** no mesmo ponto.

```animacao
duble-em-cena
```

## Preciso dele?

```ramos
O que o sistema usa?
VMs que não dá para recriar -> Site Recovery
VMs iguais, criadas por imagem -> Recrie com Terraform
App Service, contêineres, bancos gerenciados -> A replicação do próprio serviço
```

## Como funciona

```fluxo
Um agente na VM vê cada gravação no disco
Ela passa por uma conta de Storage de cache
Chega aos discos de réplica na outra região
A cada 5 minutos nasce um ponto de recuperação
```

Os pontos a cada cinco minutos são *crash-consistent*: como se a energia tivesse caído. Para bancos, ligue também os *app-consistent*, que gravam o que está na memória antes.

## A partir do Brasil

A **Brazil South** pode replicar para a Brazil Southeast e para regiões dos **EUA**, como South Central US e East US 2. O contrário não vale: ela não serve de destino para outras regiões, só de **retorno**.

> [!atencao] Rede do outro lado
>
> A VM sobe com o **mesmo sistema**, e com **outro IP**. Crie antes a VNet, os NSGs, o DNS e os endpoints privados na região de destino. Use nomes, e não IPs, dentro das aplicações.

## O plano de recuperação

```fluxo
Grupo 1: banco e diretório
Pausa: uma pessoa confere o banco
Grupo 2: aplicações
Grupo 3: servidores web
Script: apontar o DNS
```

## Testar sem susto

O **test failover** sobe as VMs em uma rede **isolada**, e a produção nem percebe. Faça a cada trimestre, e termine com **Cleanup test failover**, senão as VMs de teste ficam cobrando.

| | Preço, Brazil South (dez. 2026) |
| --- | --- |
| Cada VM protegida | US$ 25 por mês |
| Discos de réplica e tráfego entre regiões | À parte |
| VMs no destino | Só depois da virada |

> [!nao] Capacidade não é garantida
>
> Num desastre regional, **todos** correm para a mesma região vizinha. Se o sistema não pode esperar, faça uma [reserva de capacidade](/conceitos/reserva-de-capacidade-no-azure) no destino.
