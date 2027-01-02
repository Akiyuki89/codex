> [!definicao]
>
> Muitos sistemas ficam quietos no dia normal e correm no dia ruim: mais mudanças, mais avisos, mais trabalho, na hora em que há menos força. A AWS usa em partes críticas a ideia oposta: **trabalho constante**. O esforço é o mesmo com zero ou com mil problemas.

> [!analogia] A ronda do vigia
>
> Um vigia só sai da guarita quando o alarme toca. Em uma noite com vinte alarmes, ele não dá conta. O outro faz a **mesma ronda**, a cada dez minutos, com ou sem barulho. Na noite dos vinte alarmes, a ronda dele é igual à de ontem.

```animacao
ronda-do-vigia-aws
```

## Avisar mudanças ou enviar tudo

Mil servidores, e é preciso avisar a cem balanceadores quem está bem.

```py esforco.py
SERVIDORES, DESTINOS = 1000, 100
print(f"{'servidores com problema':>24}{'só as mudanças':>17}{'a lista inteira':>18}")
for ruins in (0, 5, 200, 1000):
    mudancas = ruins * DESTINOS
    lista = DESTINOS                              # um arquivo de tamanho fixo para cada destino
    print(f"{ruins:>24}{mudancas:>17}{lista:>18}")
```

```text envios por rodada
 servidores com problema   só as mudanças   a lista inteira
                       0                0               100
                       5              500               100
                     200            20000               100
                    1000           100000               100
```

Na coluna do meio, o dia ruim pede cem mil envios, e o dia bom, nenhum. Ninguém testou esse dia. Na da direita, **todo dia é o dia ruim**. Um bit por servidor faz a lista inteira caber em 125 bytes.

Há outro ganho: se um aviso se perde, o próximo conserta. Não existe "a mudança que não chegou".

## O desenho mais usado

**Configuração por arquivo inteiro**

```fluxo
Gerador | a cada dez segundos, monta o arquivo completo
S3 | recebe, mudou ou não mudou
Cada servidor | busca a cada dez segundos, mudou ou não mudou
Se falhar | continua com o último, e busca no próximo giro
```

Parece desperdício. A conta, com cem servidores buscando a cada dez segundos:

```text um mês
S3, leituras            26.000.000 leituras  US$     14,56
S3, envios e listagens       263.000 envios  US$      1,84
----------------------------------------------------------
Total do mês                                 US$     16,40
```

Por cerca de dezesseis dólares por mês, some uma fila, um serviço de avisos e as falhas dos dois. Preços de São Paulo, em janeiro de 2027.

## A checagem de saúde que derruba tudo

O balanceador pergunta a cada cópia: "você está bem?". O que ela deve responder?

| Checagem | Confere | Risco |
|---|---|---|
| Rasa | o programa responde | não vê que ele perdeu o banco |
| Profunda | banco, cache e serviço de e-mail | o e-mail cai, e **todas** as cópias se dizem doentes |

O e-mail fora do ar virou o site inteiro fora do ar. A regra:

```ramos
O que pôr na checagem do balanceador?
Problema só desta cópia: disco cheio, processo travado -> sim; trocá-la resolve
Problema de todas: banco fora, API de terceiro fora -> não; trocar não resolve
Dependência que só uma tela usa -> não; essa tela mostra um aviso
```

As dependências comuns vão para **alarmes**, e não para a checagem que retira cópias.

## Se todos estão doentes, ninguém está

Quando a checagem reprova **todas** as cópias, o Application Load Balancer volta a mandar tráfego para todas. Chama-se *fail open*. A aposta é boa: é mais provável que a checagem esteja errada do que todas as cópias terem morrido no mesmo segundo.

Use a mesma ideia no seu código. Um robô que desliga máquinas ruins deve ter um limite: "se mais de 20% parecem ruins, pare e chame uma pessoa".

## A queda que se alimenta

Certas quedas continuam **depois** que a causa passou:

**O círculo**

```fluxo
Cache reinicia | vazio
Todas as leituras vão ao banco | ele fica lento
As chamadas estouram o tempo | e tentam de novo
Nada entra no cache | porque nada termina a tempo
Volta ao começo | com mais carga que antes
```

O gatilho durou um minuto, e a queda dura horas. Sai-se dela **tirando carga**: recusar parte das pessoas, aquecer o cache, e deixar entrar aos poucos. Um sistema de trabalho constante não entra no círculo, porque o esforço não cresce com a falha.

> [!atencao] O modo de emergência nunca testado
>
> "Se o cache cair, lemos do banco" é um caminho que roda uma vez por ano, no pior dia. A AWS evita esses desvios sempre que pode. Se você precisa de um, use-o **toda semana**, com um pedaço do tráfego, ou ele não existe.
