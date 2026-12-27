> [!definicao]
>
> **Alta disponibilidade** é continuar funcionando quando uma peça falha. **Recuperação de desastre** (DR) é voltar quando cai **muita coisa** de uma vez.

> [!analogia] Pneu e seguro
>
> O **estepe** resolve um furo em dez minutos: alta disponibilidade. O **seguro** resolve a perda total em alguns dias: recuperação de desastre. Você quer os dois, e sabe que não são a mesma coisa.

## Duas perguntas ao negócio

- **RTO**: em quanto tempo precisa **voltar**?
- **RPO**: quanto do que foi feito por último pode se **perder**?

| Sistema | RTO | RPO |
| --- | --- | --- |
| Pagamento | Minutos | Quase zero |
| Loja | 1 hora | 5 minutos |
| Relatório interno | 1 dia | 1 dia |

Quem responde é o **dono do negócio**, vendo o preço de cada opção. *"Zero e zero"* é a resposta de quem não viu a conta.

## Os degraus

| Desenho | Aguenta | Custo extra |
| --- | --- | --- |
| Uma instância | Nada | — |
| **Três zonas** | A queda de um datacenter | Baixo |
| Backup em outra região | Perda da região, voltando em horas | Baixo |
| **Ativo-passivo** (*warm standby*) | Perda da região, voltando em minutos | Médio |
| **Ativo-ativo** | Perda da região, quase sem notar | O dobro, e muita complexidade |

```animacao
estepe-e-seguro
```

```ramos
Até onde subir?
Sistema comum -> Três zonas e backup em outra região
Parar uma hora custa caro -> Ativo-passivo
Parar um minuto custa caro, e há time para isso -> Ativo-ativo
```

## O caso do Brasil

A região par da **Brazil South** é a **South Central US**, no Texas. A **Brazil Southeast**, no Rio, tem acesso restrito e serve de destino de recuperação: é preciso **pedir**.

> [!atencao] O dado pode sair do país?
>
> Ligar a cópia geográfica (GRS) manda os dados para os **Estados Unidos**. Pode ser permitido, com base legal e contrato, mas decida com o jurídico **antes**. Veja [privacidade e LGPD](/conceitos/compliance-no-azure).

## Cada serviço à sua maneira

| Serviço | Zona | Outra região |
| --- | --- | --- |
| [SQL Database](/conceitos/azure-sql-database) | Uma opção | *Failover group* |
| [PostgreSQL](/conceitos/azure-database-for-postgresql) | Alta disponibilidade | Réplica de leitura |
| [Cosmos DB](/conceitos/azure-cosmos-db) | Uma opção | Mais regiões na conta |
| [Storage](/conceitos/redundancia-do-azure-storage) | ZRS | GZRS |
| [App Service](/conceitos/app-service-em-producao) | Uma opção | Outro plano e [Front Door](/conceitos/azure-front-door) |
| [Key Vault](/conceitos/azure-key-vault) | Automático | Na Brazil South, **não vai** sozinho: tenha um cofre em cada região |

## A ordem de volta

```fluxo
Decidir: quem tem autoridade para virar?
Dados: promover a réplica do banco
Aplicação: subir a escala na outra região
Entrada: apontar o Front Door
Conferir com uma compra de verdade
```

> [!nao] Virar sozinho, por qualquer soluço
>
> O *failover* automático entre regiões dispara em uma falha de dois minutos, perde dados e deixa **duas regiões** achando que mandam. Entre zonas, automático. Entre regiões, **uma pessoa decide**, com um botão que já foi testado.

> [!sim] Infraestrutura em código é metade do plano
>
> Se a região nova é o mesmo Terraform com outra variável, recriar leva minutos. Se foi feita no portal, leva dias, e ninguém lembra de tudo.
