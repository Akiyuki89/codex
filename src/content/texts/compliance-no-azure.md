> [!definicao]
>
> **Compliance** é seguir as regras que se aplicam a você (LGPD, PCI, ISO 27001) e **conseguir provar**.

> [!analogia] Vigilância sanitária
>
> O restaurante não limpa a cozinha porque o fiscal vem. Limpa todo dia e **anota na folha da parede**. Quando ele chega, basta mostrar a folha.

> [!atencao] "O Azure é certificado, então estamos em dia"
>
> O Azure ser certificado diz que o **prédio** está certo. Um Storage público com CPFs, dentro de um Azure certificado, é um vazamento **seu**. Veja a [divisão de responsabilidades](/conceitos/responsabilidade-compartilhada-no-azure).

## Regra, trava e prova

| A regra diz | A trava | A prova |
| --- | --- | --- |
| Dados ficam no Brasil | [Policy](/conceitos/azure-policy) de regiões permitidas | Relatório de conformidade |
| Só quem precisa acessa | [RBAC](/conceitos/azure-rbac) e revisão a cada trimestre | Histórico das revisões |
| Registros por 5 anos | Retenção e [Blob imutável](/conceitos/protecao-de-dados-no-blob) | A política travada |
| Tudo cifrado | Padrão do Azure, e Policy | Inventário |

O **Defender for Cloud** já traz painéis para ISO 27001, PCI DSS, CIS e outros, que mostram item por item.

```bash
az policy state summarize --query "results.{fora:nonCompliantResources, politicas:nonCompliantPolicies}" --output table
```

## Saber onde estão os dados

O **Microsoft Purview** percorre bancos e arquivos, reconhece CPF, cartão e e-mail, e monta um **mapa**: que dado existe, onde e de onde veio.

## LGPD no desenho do sistema

```fluxo
Colete só o que precisa
Anote para quê e por quanto tempo
Apague sozinho no fim do prazo
Saiba exportar e apagar os dados de uma pessoa
```

O pedido *"apaguem meus dados"* chega um dia. Se o CPF está copiado em doze lugares, incluindo os logs, ninguém consegue atender.

> [!nao] Dados reais no ambiente de teste
>
> Copiar a produção para "testar melhor" entrega os dados dos clientes ao ambiente com **menos** proteção. Use dados inventados ou mascarados.

> [!sim] Backup e apagamento
>
> Dado pessoal apagado do banco ainda vive no backup até ele vencer. Escreva isso na sua política, com o prazo. É uma resposta aceitável, desde que seja **verdadeira**. E converse com o jurídico: este texto não o substitui.
