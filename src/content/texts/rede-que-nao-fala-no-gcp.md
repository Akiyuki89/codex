> [!definicao]
>
> Quando dois pontos não conversam, há uma lista curta de culpados: **nome**, **rota**, **firewall** e **programa**. As ferramentas do **Network Intelligence Center** testam cada um.

> [!analogia] A carta que não chega
>
> O **endereço** está certo (DNS)? Existe **estrada** até lá (rota)? A **portaria** deixa entrar (firewall)? Tem **alguém em casa** (o programa)? Perguntar na ordem economiza a tarde.

```animacao
carta-que-nao-chega
```

## O que o erro conta

| O que aparece | Significa |
| --- | --- |
| `could not resolve host` | **Nome**: zona privada não ligada a esta VPC |
| Fica parado até `timed out` | **Firewall** ou **rota**: o pacote sumiu |
| `connection refused`, na hora | **Chegou**: ninguém escuta naquela porta |
| Conecta e cai depois de um tempo | Conexão parada demais, ou NAT sem portas livres |

```bash
# de dentro de uma VM
getent hosts banco.loja.interno
nc -vz -w 3 10.10.32.5 5432
```

## Deixar o Google testar

O **Connectivity Tests** simula o pacote e lê as configurações, sem entrar em nenhuma máquina:

```bash
gcloud network-management connectivity-tests create api-ao-banco \
  --source-instance=projects/loja-prod/zones/southamerica-east1-a/instances/web-1 \
  --destination-ip-address=10.10.32.5 \
  --destination-port=5432 --protocol=TCP

gcloud network-management connectivity-tests describe api-ao-banco \
  --format="yaml(reachabilityDetails.result, reachabilityDetails.traces)"
```

O resultado mostra **cada passo**: saiu da VM, passou na regra tal, seguiu a rota tal, e foi **negado pela regra X**. Além de ler a configuração, em muitos casos ele manda pacotes de verdade.

Guarde os caminhos importantes como código, e rode depois de cada mudança na rede:

```hcl teste.tf
resource "google_network_management_connectivity_test" "api_banco" {
  name     = "api-ao-banco"
  protocol = "TCP"

  source {
    instance = google_compute_instance.web.id
  }
  destination {
    ip_address = google_compute_address.banco.address
    port       = 5432
  }
}
```

## Os casos de sempre

| Situação | Causa comum |
| --- | --- |
| VM conecta no banco, o Pod não | O firewall libera a faixa dos **nós**, e não a dos **Pods** |
| Cloud Run não acha o IP privado | Falta o Direct VPC, ou a saída está em `PRIVATE_RANGES_ONLY` com um IP que não é privado |
| Funciona na região A, e não na B | Balanceador interno sem **acesso global** |
| A enxerga B, e B enxerga C, mas A não vê C | O *peering* **não é transitivo** |
| VM sem IP público não baixa pacotes | Falta o Cloud NAT na **região** dela |
| Balanceador diz que tudo está doente | Falta liberar `35.191.0.0/16` e `130.211.0.0/22` |

> [!atencao] O firewall da própria máquina
>
> O Connectivity Tests diz "alcançável", e a conexão falha. Ele não vê o `iptables` dentro da VM, nem que o programa escuta só em `127.0.0.1`. Confira com `ss -tlnp`.

## Ver o tráfego real

Os [VPC Flow Logs](/conceitos/vpc-flow-logs-no-gcp) mostram quem falou com quem. O **Flow Analyzer** faz perguntas a eles sem escrever SQL: "quem mais mandou dados para fora ontem?". E o **Firewall Insights** aponta regras que ninguém usa e as que estão escondidas por outra.

> [!nao] Abrir tudo para testar
>
> `0.0.0.0/0` em todas as portas "só um minuto" costuma ficar por anos. Se precisar isolar, libere **uma** origem para **uma** porta, com data para apagar escrita na descrição.

> [!dominio]
>
> Desenhe o caminho no papel antes de tocar no teclado: origem, sub-rede, rota, regra de saída, regra de entrada, destino. Escreva em cada caixa o que você **confirmou** e o que está **supondo**. O problema quase sempre mora em uma caixa que diz "isso com certeza está certo".
