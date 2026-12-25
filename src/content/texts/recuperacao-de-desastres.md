A alta disponibilidade cuida da falha de **uma parte**. A recuperação de desastres (*DR*) cuida da perda de **tudo**: a região caiu, a conta foi invadida ou alguém apagou a produção.

## Quatro estratégias

| Estratégia | O que fica pronto | RTO típico | Custo |
| --- | --- | --- | --- |
| **Backup e restore** | Só as cópias dos dados | Horas a dias | Baixo |
| **Pilot light** | Dados replicados, e o resto desligado | Dezenas de minutos | Médio |
| **Warm standby** | Tudo ligado, em tamanho menor | Minutos | Alto |
| **Ativo-ativo** | Duas regiões atendendo | Perto de zero | Muito alto |

Escolha pelo RPO e pelo RTO **de cada sistema**. O checkout e o relatório interno não precisam do mesmo plano.

## O que você precisa para reconstruir

- **Dados:** backups em outra região e em outra conta.
- **Infraestrutura:** em código, com Terraform.
- **Configuração:** em código, com Ansible ou imagens prontas.
- **Aplicação:** imagens e pacotes guardados fora da região perdida.
- **Segredos e chaves:** inclusive a do backup criptografado.
- **DNS:** TTL baixo e acesso à conta do domínio.
- **Pessoas:** quem decide, quem executa e como se falam se o chat também cair.

> [!nao] O plano guardado no lugar que caiu
>
> Se o passo a passo está na wiki, e a wiki roda no servidor perdido, você não tem um plano. Guarde uma cópia fora.

## O plano, em uma página

```fluxo
Declarar: quem decide que é um desastre, e com qual critério
Comunicar: equipe, clientes e fornecedores
Restaurar: na ordem das dependências
Validar: uma lista de testes, e não "parece ok"
Redirecionar: DNS ou balanceador
Voltar: como retornar ao ambiente original
```

A ordem importa: rede, segredos, banco, filas, aplicações e só então o tráfego.

## Ensaie

Marque um **game day**: um dia em que a equipe simula a perda e segue o plano, com cronômetro. Os primeiros ensaios sempre acham algo, como uma permissão que faltava ou um passo que só uma pessoa sabia.

> [!sim] Comece pequeno
>
> Restaure um servidor inteiro, do zero, só com o que está no repositório e no backup. Se der certo, você já está à frente de muita empresa.
