> [!definicao]
>
> O **Network Watcher** reúne ferramentas para diagnosticar a rede do Azure: testar portas, ver rotas, descobrir a regra que bloqueia e capturar pacotes.

> [!analogia] Encanador com sonda
>
> O ruim quebra a parede para procurar. O bom passa uma **câmera no cano** e diz: *"o entupimento está a três metros"*.

## A ordem que economiza horas

```fluxo
O nome resolve para o IP certo?
A rota leva até lá?
Alguma regra bloqueia, na saída ou na chegada?
O serviço está ouvindo nessa porta?
```

```animacao
camera-no-cano
```

## Uma ferramenta por pergunta

| Pergunta | Ferramenta |
| --- | --- |
| Qual regra do NSG decide? | **IP flow verify** |
| Para onde vai este pacote? | **Next hop** |
| O caminho completo funciona? | **Connection troubleshoot** |
| Quais regras valem nesta placa? | **Effective security rules** |
| Funciona **sempre**? | **Connection Monitor** |
| O que há dentro do pacote? | **Packet capture** |

```bash
# a VM consegue chegar ao banco na 5432?
az network watcher test-ip-flow --resource-group rg-loja-prod --vm vm-relatorios \
  --direction Outbound --protocol TCP --local 10.10.0.4:60000 --remote 10.10.2.4:5432

# por onde ela sai?
az network watcher show-next-hop --resource-group rg-loja-prod --vm vm-relatorios \
  --source-ip 10.10.0.4 --dest-ip 10.10.2.4

# o teste completo
az network watcher test-connectivity --resource-group rg-loja-prod \
  --source-resource vm-relatorios --dest-address psql-loja-prod.postgres.database.azure.com --dest-port 5432
```

O primeiro responde `Allow` ou `Deny` e **o nome da regra**.

## O erro conta a história

| Sintoma | Quase sempre é |
| --- | --- |
| *Timeout* | Um **NSG**, um firewall ou uma rota sem volta |
| *Connection refused* | Chegou lá, mas **ninguém ouve** na porta |
| *Name not resolved* | [Zona DNS privada](/conceitos/azure-dns) sem vínculo |
| IP público onde devia ser privado | DNS do [private endpoint](/conceitos/private-endpoint) |
| Funciona às vezes | Uma instância ruim, ou [portas de saída](/conceitos/nat-gateway-no-azure) esgotadas |

> [!atencao] Ping não prova nada
>
> O balanceador e muitos serviços do Azure **não respondem** a ping, mesmo funcionando. Teste a **porta**: `nc -zv endereco 5432` ou `curl -v`.
