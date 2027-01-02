> [!definicao]
>
> Um programa com defeito dá erro. Um **modelo vencido** continua respondendo, com a mesma cara, só que errado. Acompanhar é vigiar três coisas: a máquina está bem? Os **dados** ainda se parecem com os do treino? As **previsões** se confirmaram?

> [!analogia] O relógio de parede da avó
>
> O relógio atrasa dois minutos por dia. Ninguém nota na segunda. Na sexta, perdem o ônibus. Ele nunca parou, e por isso ninguém desconfiou. A avó tem um hábito: toda noite, na hora do jornal, **confere com a televisão**. Modelo também precisa de um jornal das oito.

```animacao
relogio-da-avo-aws
```

## As três camadas

| Vigiar | Como | Demora a saber |
|---|---|---|
| A máquina | erros, tempo, memória, no CloudWatch | minutos |
| Os dados | comparar com os do treino | horas |
| O acerto | esperar o fato e comparar | dias ou meses |

A primeira é a mais fácil e a que menos diz sobre o modelo. Painel todo verde pode esconder previsão toda errada.

## Os dados mudaram?

O modelo de atraso aprendeu com entregas de até 12 km. A loja abriu um bairro novo, e ninguém avisou o modelo. Uma conta chamada **PSI** compara as duas distribuições, faixa por faixa:

```py mudou.py
import math, random
random.seed(2)
treino = [random.gauss(5, 1.5) for _ in range(5000)]
semanas = {"semana igual": [random.gauss(5, 1.5) for _ in range(500)],
           "um pouco mais longe": [random.gauss(5.5, 1.6) for _ in range(500)],
           "bairro novo": [random.gauss(5, 1.5) if random.random() < .6 else random.gauss(10, 1) for _ in range(500)]}

cortes = sorted(treino)[500::500][:9]                      # dez faixas com 10% cada
def faixas(valores):
    conta = [0] * 10
    for v in valores: conta[sum(v > c for c in cortes)] += 1
    return [max(c, .5) / len(valores) for c in conta]

base = faixas(treino)
for nome, dados in semanas.items():
    agora = faixas(dados)
    psi = sum((a - b) * math.log(a / b) for a, b in zip(agora, base))
    print(f"{nome:20} PSI {psi:.2f}  {'mudou: investigar' if psi > .25 else 'atenção' if psi > .1 else 'normal'}")
```

O resultado:

```text saída
semana igual         PSI 0.01  normal
um pouco mais longe  PSI 0.10  atenção
bairro novo          PSI 0.75  mudou: investigar
```

Os limites 0,1 e 0,25 são costume do ramo, e não lei. Ajuste aos seus dados. Repare que a conta não precisa saber quem atrasou: por isso ela avisa **cedo**. E avisa de mais: dado diferente não quer dizer previsão pior.

## E o acerto?

Este demora, porque a entrega precisa acontecer. Guarde cada previsão com um número, e junte depois com o fato:

```sql acerto.sql
CREATE TABLE previsao (pedido int, dia date, chance numeric, versao text);
CREATE TABLE entrega  (pedido int, atrasou boolean);
INSERT INTO previsao SELECT n, DATE '2026-12-01' + n / 100, CASE WHEN n % 10 < 2 THEN .8 ELSE .1 END, 'atraso-1' FROM generate_series(0, 399) n;
INSERT INTO entrega  SELECT n, CASE WHEN n < 200 THEN n % 10 < 2 ELSE n % 10 IN (1, 5, 7) END FROM generate_series(0, 379) n;
```

```sql medir.sql
SELECT p.dia,
       count(*)                                            AS previstas,
       count(e.pedido)                                     AS ja_sabemos,
       count(*) FILTER (WHERE e.atrasou)                   AS atrasos,
       count(*) FILTER (WHERE e.atrasou AND p.chance > .5) AS avisados
FROM previsao p LEFT JOIN entrega e USING (pedido)
GROUP BY p.dia ORDER BY p.dia;
```

```text saída
    dia     | previstas | ja_sabemos | atrasos | avisados 
------------+-----------+------------+---------+----------
 2026-12-01 |       100 |        100 |      20 |       20
 2026-12-02 |       100 |        100 |      20 |       20
 2026-12-03 |       100 |        100 |      30 |       10
 2026-12-04 |       100 |         80 |      24 |        8
(4 rows)
```

Nos dois primeiros dias, todos os atrasos foram avisados. Nos dois últimos, um terço. A coluna `ja_sabemos` evita a pressa: julgar um dia pela metade engana.

## As ferramentas em 2027

O **SageMaker Model Monitor** fazia essa comparação sozinho. Ele **não aceita clientes novos** desde 2026, assim como o Clarify e o Debugger. Quem já usava continua. A própria AWS indica, no lugar, uma combinação:

- **Evidently**, biblioteca de código aberto, rodando em tarefas do SageMaker, com o histórico no **MLflow** gerenciado;
- **[Quick Sight](/conceitos/paineis-com-amazon-quick-sight)** para os painéis;
- **CloudWatch** para alarme.

O que continua valendo é a **captura de dados**: o endpoint de tempo real grava no S3 uma amostra dos pedidos e respostas. O sem servidor não tem isso, e ali quem grava é o seu código.

```text Parte da configuração do endpoint, para a sua conta
"DataCaptureConfig": {
  "EnableCapture": true, "InitialSamplingPercentage": 20,
  "DestinationS3Uri": "s3://quitanda-ml/captura/",
  "CaptureOptions": [{ "CaptureMode": "Input" }, { "CaptureMode": "Output" }]
}
```

Essa pasta guarda dados de clientes. Criptografe, limite o acesso e ponha **validade**.

## Mudou. E agora?

**Do alarme à decisão**

```fluxo
Confere a origem | a coluna mudou de nome ou de unidade?
Confere o acerto | piorou de verdade ou só mudou o público?
Treina de novo | com dados recentes
Compara | novo e antigo, no mesmo teste
Troca | por uma fatia, com volta pronta
```

O primeiro passo resolve metade dos casos. Distância que passou de quilômetro para **metro** parece uma mudança no mundo, e é um erro de cadastro.

> [!atencao] O modelo que treinava com o próprio erro
>
> Retreino automático toda semana, com o que o sistema registrou. Só que o sistema só registrava entregas que o modelo **deixou** passar. Em três meses, ele só via o que já concordava com ele. Guarde um pedacinho de casos decididos sem o modelo, e nunca troque a versão sem comparar as duas no mesmo teste.
