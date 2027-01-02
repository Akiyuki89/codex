> [!definicao]
>
> O **Redshift Serverless** é o mesmo [warehouse](/conceitos/o-que-e-um-data-warehouse-no-redshift), sem máquinas para escolher. Você define uma **capacidade base**, e o serviço liga quando chega uma consulta, cresce se precisar e para quando acaba. A medida é a **RPU**: uma porção de processamento com 16 GB de memória.

> [!analogia] O gerador do salão de festas
>
> No salão alugado, a luz forte vem de um **gerador**. Ele só bebe combustível ligado. Mas cada partida gasta **um minuto de óleo**, mesmo que a pessoa só queira achar um brinco. Se alguém entra a cada cinco minutos para procurar o brinco, o gerador passa a noite funcionando para quase nada.

```animacao
gerador-do-salao-aws
```

## As duas partes

| Nome | Guarda | Exemplo |
|---|---|---|
| **Namespace** | os dados, usuários e a chave de criptografia | `quitanda-dados` |
| **Workgroup** | a capacidade, a rede e os limites | `quitanda-paineis` |

Separar permite dar um workgroup pequeno aos painéis e outro à carga da madrugada, cada um com o seu limite.

```bash
aws redshift-serverless create-namespace --namespace-name quitanda-dados \
  --manage-admin-password --db-name vendas

aws redshift-serverless create-workgroup --workgroup-name quitanda-paineis \
  --namespace-name quitanda-dados --base-capacity 8 --max-capacity 32 \
  --no-publicly-accessible
```

Estes comandos são para a sua conta. `--manage-admin-password` cria a senha e a guarda no [Secrets Manager](/conceitos/aws-secrets-manager), então ela não passa pela sua tela.

## A capacidade base

O valor de fábrica é **128 RPUs**, pensado para empresa grande. Dá para pedir de 8 a 512. Existe a opção de **4 RPUs**, até 32 TB, mas só em algumas regiões, e São Paulo **não está na lista** de janeiro de 2027.

Base maior não encarece tudo na mesma proporção: a consulta costuma terminar antes. O que pesa é o que não fica mais rápido, como uma pergunta de meio segundo.

## O minuto mínimo

Cada vez que o workgroup acorda, cobra-se **no mínimo 60 segundos**. Depois disso, por segundo. Veja o que acontece com uma pergunta de dois segundos, conforme o intervalo entre elas:

```py acordar.py
def rpu_horas(intervalo_s, duracao_s=2, rpus=8, horas=24):
    """Cada consulta abre, ou estende, uma janela cobrada de pelo menos 60 s."""
    cobrado = fim = inicio = 0
    for t in range(0, horas * 3600, intervalo_s):
        if t >= fim:
            cobrado += fim - inicio; inicio = t; fim = t + 60
        fim = max(fim, t + duracao_s)
    return (cobrado + fim - inicio) / 3600 * rpus

for nome, s in (("uma por hora", 3600), ("a cada 5 minutos", 300), ("a cada 30 segundos", 30)):
    print(f"{nome:20} {rpu_horas(s):6.1f} RPU-horas por dia")
```

O resultado:

```text saída
uma por hora            3.2 RPU-horas por dia
a cada 5 minutos       38.4 RPU-horas por dia
a cada 30 segundos    192.0 RPU-horas por dia
```

A última linha é o dia **inteiro** ligado (8 RPUs vezes 24 horas), com consultas de dois segundos. É a conta do pior caso, em que cada pergunta acorda o serviço de novo. Quem faz isso costuma ser o **teste de conexão** dos programas: eles mandam um `SELECT 1` de tempos em tempos para saber se o banco vive. A documentação avisa que essas perguntas também são cobradas.

O que fazer:

1. Desligue o teste de conexão ou aumente o intervalo.
2. Atualize os painéis na hora em que alguém vai olhar, e não a cada minuto.
3. Guarde o resultado no painel, como o [SPICE do Quick Sight](/conceitos/paineis-com-amazon-quick-sight) faz.

## O limite que salva

```bash
aws redshift-serverless create-usage-limit \
  --resource-arn arn:aws:redshift-serverless:sa-east-1:123456789012:workgroup/ID-DO-WORKGROUP \
  --usage-type serverless-compute --amount 60 --period daily --breach-action deactivate
```

Passou de 60 RPU-horas no dia, o workgroup **para de aceitar consultas**. Há opções mais leves: `log`, que só registra, e `emit-metric`, que dispara um [alarme](/conceitos/alarmes-do-cloudwatch). Para estudo, `deactivate`. Para produção, as duas outras e uma pessoa avisada.

`--max-capacity` é outra proteção: limita o quanto ele cresce de uma vez.

## Serverless ou provisionado

A conta é de horas ocupadas. Some quantas horas do dia o warehouse trabalha de verdade:

| Uso | Costuma compensar |
|---|---|
| Carga de madrugada e relatórios da manhã | Serverless |
| Painéis abertos o dia inteiro, todo dia | Provisionado, com reserva |
| Picos sem hora | Serverless |
| Ninguém sabe ainda | Serverless por um mês, medindo |

Multiplique as RPU-horas do mês pelo preço da sua região, que está na página do Redshift, e compare com o cluster ligado 730 horas. O armazenamento é cobrado à parte nos dois.

> [!atencao] O painel esquecido na TV
>
> Alguém pôs o painel de vendas na televisão da sala, com atualização automática a cada 30 segundos. Ninguém olha à noite, no domingo ou no feriado, e o warehouse não dorme nunca. Procure por isso antes de culpar as consultas grandes.
