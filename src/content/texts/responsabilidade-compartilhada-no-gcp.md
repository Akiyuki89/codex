> [!definicao]
>
> No modelo de **responsabilidade compartilhada**, o Google garante a segurança **da** nuvem, e você garante a segurança do que coloca **na** nuvem.

> [!analogia] O shopping e a sua loja
>
> O shopping tem vigia, câmera, gerador e porta reforçada. Mas, se você vai embora e **deixa a grade da loja aberta**, o problema é seu.
>
> Na nuvem, a grade aberta é um bucket público ou uma chave de acesso esquecida no GitHub.

```animacao
grade-aberta
```

## Quem cuida do quê

| Assunto | VM (IaaS) | Gerenciado (PaaS e serverless) | SaaS |
| --- | --- | --- | --- |
| Dados e quem os acessa | Você | Você | Você |
| Contas, senhas e segundo fator | Você | Você | Você |
| Código da aplicação | Você | Você | Google |
| Rede e firewall | Você | Dividido | Google |
| Sistema operacional e correções | **Você** | Google | Google |
| Máquina, rede física e prédio | Google | Google | Google |

As duas primeiras linhas nunca saem da sua mão. **Dados e identidades são sempre seus.**

## O que é destino compartilhado

O contrato diz quem é o culpado. Isso não evita o acidente. Por isso o Google usa a expressão **shared fate**, ou destino compartilhado: se o cliente é invadido, os dois perdem.

Na prática, a ideia aparece em três coisas:

| O que o Google oferece | Exemplo |
| --- | --- |
| **Padrões seguros de fábrica** | Organizações novas já nascem com a criação de chaves de conta de serviço bloqueada |
| **Modelos prontos** | O Enterprise Foundations Blueprint, um conjunto de Terraform com a base de uma empresa |
| **Vigilância** | O Security Command Center aponta bucket público e permissão exagerada |

## Três enganos comuns

> [!nao] O Google faz backup de tudo
>
> Alguns serviços fazem cópias automáticas, como o Cloud SQL. Discos de VM só têm cópia se **você** criar a agenda. Confira serviço por serviço.

> [!nao] Tenho réplica, então estou protegido
>
> Réplica protege contra **máquina quebrada**. Se alguém apagar uma tabela, a réplica apaga junto, com muita eficiência. Contra gente, a proteção é backup, versões e exclusão reversível.

> [!nao] Está na nuvem, então está seguro
>
> A nuvem vem com cadeados. Eles precisam ser **trancados**.

## As cinco perguntas

Antes de levar um serviço novo para produção, responda:

1. **Quem** consegue entrar?
2. **De onde** dá para chegar nele?
3. Quem **atualiza** o que roda por baixo?
4. Se eu apagar tudo sem querer, **como volto**?
5. Como eu **fico sabendo** que algo deu errado?

> [!atencao] Com IA, a conta é a mesma
>
> O Google cuida do modelo e da plataforma. O que o seu aplicativo **envia** ao modelo, quem pode usá-lo e o que ele tem permissão de fazer continuam com você. Veja [segurança de IA](/conceitos/seguranca-de-ia-no-gcp).
