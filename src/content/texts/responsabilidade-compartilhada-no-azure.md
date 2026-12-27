> [!definicao]
>
> No modelo de **responsabilidade compartilhada**, a Microsoft garante a segurança **da** nuvem, e você garante a segurança do que coloca **na** nuvem.

> [!analogia] O prédio e o apartamento
>
> O condomínio cuida do portão, do elevador e da estrutura. Mas se você **deixar a porta do apartamento aberta** e levarem a sua TV, a culpa não é do síndico.
>
> Na nuvem, a porta aberta é um banco público na internet ou uma senha no GitHub.

```animacao
predio-e-apartamento
```

## Quem cuida do quê

| Assunto | VM (IaaS) | PaaS | SaaS |
| --- | --- | --- | --- |
| Dados e quem os acessa | Você | Você | Você |
| Contas, senhas e MFA | Você | Você | Você |
| Código da aplicação | Você | Você | Microsoft |
| Configuração de rede e firewall | Você | Dividido | Microsoft |
| Sistema operacional e atualizações | **Você** | Microsoft | Microsoft |
| Servidor físico, rede e prédio | Microsoft | Microsoft | Microsoft |

Repare nas duas primeiras linhas: **dados e identidades são sempre seus**. Não existe serviço que tire isso de você.

## Três enganos comuns

> [!nao] A Microsoft faz backup de tudo
>
> Alguns serviços fazem cópias automáticas, como o Azure SQL. Outros, como VMs e Blob Storage, só guardam o que **você ligou**. Confira serviço por serviço.

> [!nao] Tenho três réplicas, então estou protegido
>
> Réplica protege contra **disco queimado**. Se alguém apagar um arquivo, as três réplicas o apagam juntas, com muita eficiência. Contra gente, a proteção é backup, versões e exclusão reversível.

> [!nao] Está no Azure, então está seguro
>
> O Azure vem com cadeados. Eles precisam ser **trancados**: acesso público desligado, MFA, permissão mínima, correções em dia.

## Como usar isso no dia a dia

Para cada serviço novo, responda a cinco perguntas antes de ir para produção:

1. Quem consegue **entrar** (identidade)?
2. De **onde** dá para chegar nele (rede)?
3. Quem **atualiza** o software por baixo?
4. Se eu apagar tudo sem querer, **como volto**?
5. Como eu **fico sabendo** que algo deu errado?

> [!atencao] IA também entra na conta
>
> Em serviços de IA generativa, a Microsoft cuida do modelo e da plataforma. O que o seu aplicativo **envia** ao modelo, quem pode usá-lo e o que ele tem permissão de fazer continuam com você.
