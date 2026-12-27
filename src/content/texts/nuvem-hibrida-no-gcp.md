> [!definicao]
>
> Uma arquitetura **híbrida** divide o sistema entre o **seu datacenter** e a nuvem. **Multicloud** divide entre **nuvens**. As duas funcionam, e as duas custam mais do que ficar em um lugar só.

> [!analogia] A mudança de casa em etapas
>
> Durante a reforma, você **mora nas duas**. A cozinha já é na nova, e as roupas ainda estão na velha. Funciona, com um bom **corredor** entre elas. Mas se toda receita pede ir e voltar **dez vezes**, o jantar não sai. E ninguém quer pagar **dois aluguéis** para sempre.

```animacao
duas-casas
```

## Os bons motivos

| Motivo | Exemplo |
| --- | --- |
| **Transição** | Migrar em um ano, sistema por sistema |
| **Lei ou contrato** | Um dado que não pode sair do prédio |
| **Distância** | A fábrica precisa responder em 5 ms |
| **Investimento** | Servidores comprados no ano passado |
| **Dependência** | Cada nuvem no que ela faz melhor, com poucas ligações |

"Para não depender de um fornecedor" é o mais citado e o que menos se sustenta: você passa a depender de **dois**.

## A ponte

**A ordem de construir**

```fluxo
Faixas de IP que não se repetem
VPN no começo, Interconnect quando o tráfego pedir
Nomes que resolvem dos dois lados
A mesma identidade para pessoas e programas
Registros e alertas em um lugar só
Só então, o primeiro sistema
```

```hcl nomes.tf
# da nuvem para o datacenter: quem sabe é o DNS de lá
resource "google_dns_managed_zone" "datacenter" {
  name       = "datacenter"
  dns_name   = "interno.loja.example."
  visibility = "private"

  private_visibility_config {
    networks {
      network_url = google_compute_network.loja.id
    }
  }
  forwarding_config {
    target_name_servers {
      ipv4_address    = "192.168.10.53"
      forwarding_path = "private"
    }
  }
}

# do datacenter para a nuvem: uma porta de entrada para perguntas
resource "google_dns_policy" "entrada" {
  name                      = "perguntas-do-datacenter"
  enable_inbound_forwarding = true
  networks {
    network_url = google_compute_network.loja.id
  }
}
```

> [!atencao] Tudo certo, e o DNS não responde
>
> As perguntas saem do Google a partir da faixa `35.199.192.0/19`. O datacenter precisa **aceitar** essa origem e saber **voltar** por ela pela VPN. Esquecer essa rota é o erro clássico.

## O que cruza a ponte

A ponte tem uns 10 a 30 milissegundos. Uma chamada, tudo bem. Uma tela que faz **cem consultas** ao banco do outro lado soma **três segundos**.

| Divida assim | Evite |
| --- | --- |
| Sistema inteiro de um lado, com o seu banco | Aplicação na nuvem e banco no datacenter, por muito tempo |
| Eventos e arquivos cruzando | Transações cruzando |
| Leitura de uma cópia local | Cada clique atravessando |

## Kubernetes dos dois lados

Com uma **frota** (*fleet*), clusters do GKE, de outras nuvens e do datacenter são vistos juntos: a mesma política, o mesmo Git, a mesma identidade. O **Google Distributed Cloud** leva o próprio software do Google para dentro do seu prédio.

> [!nao] O menor denominador comum
>
> Para "poder trocar de nuvem amanhã", a empresa usa só o que existe em todas, e refaz à mão o que cada uma já dá pronto. Paga o preço **todos os dias** por uma troca que quase nunca acontece. Contêiner, PostgreSQL e Terraform já dão uma boa saída.

> [!dominio]
>
> Escreva no projeto a **data do fim** da convivência e o que desliga em cada mês. Sem isso, o "temporário" faz aniversário. Os últimos dois sistemas, os que ninguém quer mexer, são os que mantêm vivo o datacenter inteiro, com a conta inteira.
