> [!definicao]
>
> **AWS Network Firewall** é um firewall gerenciado que fica no meio do caminho e **lê** o tráfego. Um security group só conhece endereços e portas. Este sabe responder: "este servidor está indo para `api.pagamentos.com.br` ou para um site que ninguém conhece?".

> [!analogia] O raio X da doca
>
> O segurança da doca olha o crachá do motorista e o destino na nota. Está tudo certo, e o caminhão sai. Só que, dentro das caixas de banana, alguém pôs outra coisa. O raio X vê a caixa por dentro. É lento e caro, então só se instala na doca por onde **tudo** passa, e não em cada porta.

```animacao
raio-x-da-doca-aws
```

## O que o security group não vê

Um programa da quitanda foi invadido por uma biblioteca com código malicioso. Ele manda a lista de clientes para fora, pela porta 443. O security group olha: saída, porta 443, permitido. Passa.

Não dá para liberar só os endereços certos, porque o da API de pagamento muda toda semana. O que não muda é o **nome**. E o nome aparece, sem cifra, no começo de quase toda conversa HTTPS, num campo chamado **SNI**.

## As três camadas de ferramenta

| | Security group | DNS Firewall | Network Firewall |
| --- | --- | --- | --- |
| Decide por | Endereço, porta, grupo | Nome perguntado ao DNS | Nome, protocolo, conteúdo, assinatura |
| Como se escapa | Porta 443 para qualquer lugar | Ligando direto no endereço, sem perguntar o nome | Precisa de muito mais trabalho |
| Preço | Zero | US$ 0,60 por milhão de perguntas | Centenas de dólares por mês |

O [WAF](/conceitos/aws-waf) é outra coisa: protege a **entrada** do seu site contra pedidos mal-intencionados.

## Como ele entra no caminho

O firewall vive em sub-redes só dele, uma por zona. Não há agente nem proxy: são as [rotas](/conceitos/tabelas-de-rotas-na-aws) que desviam.

**A saída com inspeção**

```fluxo
Servidor, na sub-rede de aplicação
NAT Gateway | a tabela da aplicação aponta para ele
Endpoint do firewall | a tabela da sub-rede do NAT aponta para ele, e não para o portão
Internet Gateway | a tabela da sub-rede do firewall aponta para o portão
Site permitido
```

A **volta** precisa fazer o mesmo caminho. Isso pede uma tabela de rotas presa ao próprio Internet Gateway, que manda o tráfego destinado à sub-rede do NAT passar antes pelo firewall. Se só a ida passar por ele, ele vê meia conversa e derruba. É o erro número um de quem monta à mão.

Com muitas redes, prende-se o firewall direto no [Transit Gateway](/conceitos/aws-transit-gateway), e a AWS cuida das sub-redes.

## A lista de destinos permitidos

Política, grupo de regras e firewall, em Terraform. Foi conferido com `terraform validate`; o emulador não cria este serviço.

```hcl firewall.tf
resource "aws_networkfirewall_rule_group" "saida" {
  name     = "quitanda-destinos"
  type     = "STATEFUL"
  capacity = 100
  rule_group {
    rule_variables {
      ip_sets {
        key = "HOME_NET"
        ip_set { definition = ["10.20.0.0/16"] }
      }
    }
    rules_source {
      rules_source_list {
        generated_rules_type = "ALLOWLIST" # só o que está na lista
        target_types         = ["TLS_SNI", "HTTP_HOST"]
        targets              = ["api.pagamentos.com.br", ".amazonaws.com", ".npmjs.org"]
      }
    }
  }
}

resource "aws_networkfirewall_firewall_policy" "quitanda" {
  name = "quitanda"
  firewall_policy {
    stateless_default_actions          = ["aws:forward_to_sfe"] # mande tudo para a inspeção
    stateless_fragment_default_actions = ["aws:forward_to_sfe"]
    stateful_rule_group_reference { resource_arn = aws_networkfirewall_rule_group.saida.arn }
  }
}

resource "aws_networkfirewall_firewall" "quitanda" {
  name                = "quitanda"
  vpc_id              = aws_vpc.quitanda.id
  firewall_policy_arn = aws_networkfirewall_firewall_policy.quitanda.arn
  dynamic "subnet_mapping" {
    for_each = aws_subnet.firewall
    content { subnet_id = subnet_mapping.value.id }
  }
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

O ponto na frente de `.npmjs.org` inclui os subdomínios. Além de listas de nomes, ele aceita regras no formato do **Suricata**, um detector de ataques de código aberto, e grupos prontos mantidos pela AWS.

Comece em modo de **alerta**, que registra sem bloquear, por duas semanas. Sempre aparece um destino legítimo de que ninguém lembrava.

## Quanto custa

Cobra por endpoint ligado, por hora, e por GB. A página oficial dá como exemplo US$ 0,395 por hora e US$ 0,065 por GB na Virgínia (janeiro de 2027); o de São Paulo sai na tabela da mesma página. Com o preço da Virgínia, três zonas são perto de **US$ 865 por mês**, antes do primeiro GB.

Há um alívio: o NAT de zona que fica no mesmo caminho tem hora e GB perdoados. O NAT **regional** não entra nessa conta.

```ramos
Vale para o seu caso?
Norma do setor exige inspeção de tráfego -> Sim
Muitas contas, com saída centralizada -> Sim, um conjunto para todas
Um sistema pequeno -> DNS Firewall, security group de saída fechado e GuardDuty
Proteger o site de ataques -> É o WAF, e não este
```

## DNS Firewall, o irmão barato

Ele responde "não existe" quando alguém pergunta por um domínio fora da lista. Liga-se à VPC em minutos, sem mexer em rota. Não segura quem já sabe o endereço numérico, mas barra os programas maliciosos que procuram o dono por nome, o caso mais comum. Está em [DNS privado e Resolver](/conceitos/dns-privado-e-resolver-na-aws).

> [!nao] E o que está cifrado?
>
> Ele vê o nome do site, e não o conteúdo. Há uma opção de abrir o TLS, que exige instalar um certificado seu em cada servidor e cobra à parte. Com o nome cifrado (ECH), que alguns sites já usam, a lista por SNI deixa de ver o destino.

> [!atencao] Ele vira o caminho de todos
>
> Uma regra errada derruba o sistema inteiro de uma vez. Trate a lista como código: no Git, com revisão e com um jeito de voltar atrás em um minuto.
