> [!definicao]
>
> As quedas do [S3](/conceitos/a-queda-do-s3-em-2017), do [Kinesis](/conceitos/a-queda-do-kinesis-em-2020) e da [us-east-1](/conceitos/a-queda-da-us-east-1-em-outubro-de-2025-na-aws) tiveram gatilhos diferentes e um **enredo parecido**: uma peça pequena falha, outras dependiam dela sem que ninguém lembrasse, e a volta é mais lenta que a queda. O seu sistema tem o mesmo enredo, em tamanho menor.

> [!analogia] A receita da vizinha
>
> A vizinha queimou o bolo. Dá para rir, ou dá para perguntar **o que no seu forno é igual**. Ela não sabia que o termostato estava solto. Você já conferiu o seu? Aprender com o bolo dos outros sai pelo preço de uma conversa. Aprender com o seu custa a **festa**.

```animacao
bolo-da-vizinha-aws
```

## O que se repete

| | S3, 2017 | Kinesis, 2020 | us-east-1, 2025 |
|---|---|---|---|
| Gatilho | comando digitado errado | mais servidores | dois robôs em corrida |
| O que faltou | trava na ferramenta | alarme em um limite | conferir na hora de gravar |
| Dependência esquecida | o painel de avisos | o login | a criação de máquinas |
| Por que a volta demorou | reinício nunca ensaiado | ligar aos poucos | fila que vencia antes de andar |

## Hábito 1: saber do que você depende

A conta assusta. Se o seu pedido passa por várias peças, e **todas** precisam funcionar, as falhas se somam:

```py serie.py
for pecas in (1, 3, 6, 10):
    d = 0.999 ** pecas
    print(f"{pecas:>2} x 99,9%: {d:.2%}   {(1 - d) * 365 * 24:>5.1f} horas fora por ano".replace(".", ","))
```

O resultado:

```text saída
 1 x 99,9%: 99,90%     8,8 horas fora por ano
 3 x 99,9%: 99,70%    26,3 horas fora por ano
 6 x 99,9%: 99,40%    52,4 horas fora por ano
10 x 99,9%: 99,00%    87,2 horas fora por ano
```

Há também as dependências que não aparecem no desenho. Em qual endereço o seu programa bate, mesmo configurado para São Paulo? A própria biblioteca responde, sem acessar a rede:

```py enderecos.py
import boto3
from botocore.config import Config

s = boto3.Session(aws_access_key_id="x", aws_secret_access_key="x", region_name="sa-east-1")
for nome in ("s3", "dynamodb", "sts", "iam", "route53", "cloudfront", "organizations"):
    m = s.client(nome, config=Config(ignore_configured_endpoint_urls=True)).meta
    onde = "na sua região" if "sa-east-1" in m.endpoint_url else "endereço único no mundo"
    print(f"{nome:14} {m.endpoint_url:42} {onde}")
```

O resultado:

```text saída
s3             https://s3.sa-east-1.amazonaws.com         na sua região
dynamodb       https://dynamodb.sa-east-1.amazonaws.com   na sua região
sts            https://sts.sa-east-1.amazonaws.com        na sua região
iam            https://iam.amazonaws.com                  endereço único no mundo
route53        https://route53.amazonaws.com              endereço único no mundo
cloudfront     https://cloudfront.amazonaws.com           endereço único no mundo
organizations  https://organizations.us-east-1.amazonaws.com endereço único no mundo
```

Os de endereço único têm a **administração** em uma região só, a us-east-1. Usar papéis, resolver nomes e servir páginas continua funcionando pelo mundo. **Criar e mudar** é que pode parar.

Faça a mesma lista para o que não é da AWS: pagamento, e-mail, mapas, login social.

## Hábito 2: continuar com o que já tem

Em 2025, quem tinha máquinas **ligadas** seguiu. Quem precisava **criar** parou. A isso se chama [estabilidade estática](/conceitos/estabilidade-estatica-na-aws).

- Mantenha folga para perder uma zona, em vez de contar com criar máquinas na hora.
- Não desligue tudo de madrugada se precisa ligar às seis da manhã de uma segunda de promoção.
- Guarde a última configuração boa em memória. Se o Parameter Store não responde, siga com ela.

## Hábito 3: o opcional não trava o essencial

Estatística, recomendação, registro, e-mail de boas-vindas: nada disso pode impedir uma venda. Limite de tempo curto, e siga sem:

```py opcional.py
import time
from concurrent.futures import ThreadPoolExecutor, TimeoutError

fundo = ThreadPoolExecutor(4)

def recomendacoes():
    time.sleep(3)                                   # o serviço está engasgado
    return ["cesta de inverno"]

def tenta(funcao, limite, reserva):
    try:
        return fundo.submit(funcao).result(timeout=limite)
    except TimeoutError:
        return reserva

t = time.time()
pagina = {"cesta": "US$ 12", "veja também": tenta(recomendacoes, 0.2, [])}
print(pagina, f"em {time.time() - t:.1f} s")
```

O resultado:

```text saída
{'cesta': 'US$ 12', 'veja também': []} em 0.2 s
```

A página saiu, sem as sugestões. Ninguém reclama de sugestão que não viu.

## Hábito 4: a ferramenta que recusa

Todo comando que apaga, desliga ou diminui deve **listar**, **contar** e **recusar** acima de um número. Nos recursos que doem, ligue a proteção: `deletion_protection` no banco, `prevent_destroy` no Terraform, versões no bucket.

## Hábito 5: o freio

Voltar é mais perigoso que cair. Clientes acumulados, filas cheias e caches vazios chegam **juntos**.

- Novas tentativas com [espera e sorteio](/conceitos/retry-backoff-e-jitter-segundo-a-aws).
- Concorrência máxima em quem consome a fila.
- Um jeito de recusar parte do movimento com uma resposta rápida, em vez de atender todos mal.
- Limite em automatismos que **tiram** capacidade. Se todos parecem doentes, desconfie do termômetro.

## Hábito 6: ensaiar a volta

O que nunca foi feito leva o triplo do tempo. Uma vez por trimestre, restaure o backup em outro lugar, com cronômetro. Depois, um [dia de simulação](/conceitos/dia-de-simulacao-ensaiar-o-desastre-na-aws).

Ponha a página de estado e o contato do plantão **fora** do que pode cair.

## E duas regiões?

```ramos
Quanto custa uma hora parada?
Pouco, e os clientes esperam -> uma região, duas zonas, backup em outra região
Muito, e dá para esperar algumas horas -> backup fora, e a receita de tudo no Terraform
Muito, e não dá para esperar -> banco copiado em outra região e troca ensaiada
Cada minuto vira notícia -> duas regiões atendendo, com equipe para isso
```

A maioria das empresas está na primeira ou na segunda linha. Duas regiões dobram peças, custo e maneiras de errar. Uma troca **não ensaiada** costuma piorar o dia.

## Comece nesta semana

1. Escreva as dependências em uma folha, com a pergunta "e se parar por quatro horas?".
2. Ponha limite de tempo em toda chamada externa.
3. Ligue a proteção contra apagar no banco.
4. Restaure um backup.
5. Crie um aviso em 80% para cotas e conexões.

Cinco tarefas, e nenhuma aumenta a fatura de forma relevante.

> [!atencao] Preparar-se só para a última queda
>
> Depois de outubro de 2025, muita gente fez um plano para "DNS do DynamoDB". A próxima queda vai ser outra. Ensaie **efeitos**, e não causas: "o banco sumiu", "não consigo criar nada", "o login não responde". O efeito se repete; a causa quase nunca.
