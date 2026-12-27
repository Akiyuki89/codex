> [!definicao]
>
> **CSPM** é a sigla em inglês para gestão da postura de segurança na nuvem. Na prática, é uma **vistoria**: o serviço compara os seus recursos com uma lista de boas regras e mostra o que está fora. Ele não muda nada sozinho.

> [!analogia] A vistoria do bombeiro
>
> O fiscal anda pelo prédio com uma prancheta: extintor vencido, saída trancada, fio solto. Ele **não troca o extintor**. Entrega a lista, do mais grave ao menos grave, e volta no mês que vem para ver o que mudou.

```animacao
vistoria-da-casa-digitalocean
```

## O que ele encontra

| Gravidade | Exemplo |
| --- | --- |
| **Crítica** | Dado que qualquer um pode alterar |
| **Alta** | Banco aberto à internet, sistema sem suporte |
| **Média** | Droplet sem backup ou sem monitoramento |
| **Baixa** | Melhorias de organização |

## Os planos em 27/12/2026

| | Grátis | Básico |
| --- | --- | --- |
| Preço | US$ 0 | US$ 5 por recurso coberto ao mês |
| Conta, tokens, domínios, volumes, balanceadores, VPC | Sim | Sim |
| Droplets, bancos e DOKS | Não | Os que você marcar |
| Silenciar achado e desligar regra | Não | Sim |
| Conserto rápido por botão | Não | Sim |

Um cluster conta como um recurso, mas os nós dele não entram nessa cobertura. Comece com o plano grátis e cubra só a produção.

## Rodar

No painel, em **Security**, aba **CSPM**. Pelo terminal:

```bash
doctl security scans create --wait
doctl security scans latest --severity critical
doctl security scans latest --severity high
```

As mudanças na conta já disparam uma vistoria parcial sozinhas. O **Security Advisor** resume os achados e sugere por onde começar, usando a última vistoria.

## O que fazer com a lista

1. **Crítico**: hoje.
2. **Alto**: esta semana.
3. **Médio**: entra na fila de trabalho, com dono e data.
4. **Não se aplica**: silencie só naquele recurso e escreva o motivo.

Se tudo nasce do [Terraform](/conceitos/terraform-na-digitalocean), conserte **lá**. Consertado só no painel, o próximo `apply` traz o problema de volta.

## Uma lista para fazer à mão

Mesmo sem o serviço, dá para conferir o essencial:

- [ ] Todo Droplet está atrás de um [Cloud Firewall](/conceitos/cloud-firewalls).
- [ ] O SSH só aceita o endereço do time.
- [ ] Todo banco tem [fontes confiáveis](/conceitos/conectar-ao-banco-na-digitalocean).
- [ ] Nenhum [bucket](/conceitos/acesso-ao-spaces) é público sem querer.
- [ ] [Backup](/conceitos/backups-de-droplets) ligado, com restauração testada.
- [ ] [Dois fatores](/conceitos/conta-segura-na-digitalocean) em todas as pessoas.

> [!atencao] Lista vazia não é atestado
>
> A vistoria não lê o seu código, não testa senhas fracas e não sabe se alguém já entrou. Ela cobre os descuidos de configuração, que são muitos, e só eles.

> [!nao] Silenciar para ficar verde
>
> Achado escondido sem motivo escrito volta a aparecer no dia do incidente, na pergunta “quem sabia disso?”.
