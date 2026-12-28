> [!definicao]
>
> O **backup** de Droplet é uma cópia do disco feita **sozinha**, num horário combinado. As cópias antigas somem conforme as novas chegam.

> [!analogia] O fotógrafo contratado
>
> O snapshot é a foto que você lembra de tirar. O backup é um **fotógrafo contratado** que passa todo domingo às cinco da manhã, chova ou não, e joga fora as fotos com mais de um mês. Ele não esquece. Você esqueceria.

```animacao
fotografo-de-domingo-digitalocean
```

## Os planos

Preços de dezembro de 2026:

| Plano | Frequência | Guarda por | Custo |
| --- | --- | --- | --- |
| **Básico semanal** | 1 vez por semana | 4 semanas | 20% do valor do Droplet |
| **Básico diário** | Todo dia | 7 dias | 30% do valor do Droplet |
| **Por uso** | De semanal a cada 4 horas | Você escolhe | De US$ 0,04 a US$ 0,01 por GiB por mês |

Num Droplet de US$ 6, o semanal sai por US$ 1,20. É o seguro mais barato da casa.

No plano por uso, quanto mais frequente, menor o preço **por GiB**, mas há mais cópias somando.

## Ligar

```bash
doctl compute droplet-action enable-backups <id-do-droplet> \
  --backup-policy-plan weekly \
  --backup-policy-weekday SUN \
  --backup-policy-hour 8
```

A hora é em UTC e marca o começo de uma **janela de 4 horas**. O servidor continua ligado durante a cópia. No Terraform, é o bloco `backup_policy`, mostrado em [criar um Droplet](/conceitos/criar-um-droplet), que aceita `daily` e `weekly`.

## Restaurar

Existem dois jeitos, e a diferença é enorme:

| Jeito | O que acontece |
| --- | --- |
| **Criar outro Droplet** do backup | O atual continua. Você compara e copia o que faltava |
| **Restaurar por cima** | O disco atual é **substituído**. Some o que mudou depois da cópia |

Prefira o primeiro. No segundo, tire um [snapshot](/conceitos/snapshots-na-digitalocean) antes.

## O que fica de fora

- **[Volumes](/conceitos/volumes-da-digitalocean).** Precisam de snapshot próprio.
- **Outro prédio.** A cópia mora no **mesmo datacenter**. Se o problema for a região inteira, ela não ajuda.
- **O que estava na memória.** A cópia pega o disco como ele está, como se a luz tivesse caído. Bancos de dados pedem o [backup deles](/conceitos/backup-de-banco-na-digitalocean).

> [!sim] Combine três camadas
>
> Backup automático do Droplet, *dump* do banco enviado ao [Spaces](/conceitos/spaces) em outra região, e a receita do servidor no Git. Cada uma cobre o buraco da outra.

> [!nao] Confiar sem testar
>
> Marque um dia por trimestre: crie um Droplet do último backup, entre, veja se o site abre, destrua. São vinte minutos e alguns centavos.

> [!atencao] Destruiu? Ainda dá tempo
>
> Apagar o Droplet **não** apaga os backups dele na hora: eles continuam até a data de vencimento. No painel, em *Backups & Snapshots*, dá para criar um Droplet a partir deles, ou **converter em snapshot** para guardar sem prazo.
