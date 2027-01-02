> [!definicao]
>
> Entre a noite de **19 e a tarde de 20 de outubro de 2025**, no horário do Pacífico, a região us-east-1 passou por uma queda em três ondas: **DynamoDB**, depois a criação de máquinas no **EC2**, depois o balanceador **NLB**. Dezenas de serviços foram junto. O que segue vem do comunicado oficial.

> [!analogia] Dois carteiros e o catálogo
>
> O catálogo de telefones do bairro é atualizado por **dois entregadores**, para não depender de um só. Um deles fica preso no trânsito com uma edição **velha**. Quando chega, troca a nova pela velha. Nesse momento o outro passa recolhendo edições antigas, e leva aquela. A prateleira fica **vazia**. O hospital continua aberto. Ninguém acha o número.

```animacao
catalogo-do-bairro-aws
```

## As três ondas

| Pacífico | Brasília, dia 20 | Fato |
|---|---|---|
| 23h48 | 3h48 | o endereço do DynamoDB fica sem nenhum IP |
| 0h38 | 4h38 | a equipe identifica o DNS |
| 2h25 | 6h25 | DNS restaurado; clientes voltam até 2h40 |
| 2h25 a 5h28 | 6h25 a 9h28 | o EC2 não consegue criar máquinas: o gerente das máquinas físicas entra em colapso |
| 5h30 | 9h30 | começa a onda do NLB |
| 9h36 | 13h36 | a equipe desliga a troca automática de zona do NLB |
| 10h36 | 14h36 | a rede das máquinas novas volta ao ritmo normal |
| 13h50 | 17h50 | EC2 sem freios |
| 14h09 | 18h09 | a troca automática do NLB é religada |
| 14h20 | 18h20 | ECS, EKS e Fargate normais: fim |

## Primeira onda: o endereço vazio

O DynamoDB tem centenas de milhares de registros de DNS, que mudam o tempo todo. Dois tipos de programa cuidam disso:

- o **Planner** olha a saúde dos balanceadores e escreve um **plano** novo de tempos em tempos;
- o **Enactor** pega o plano e o aplica no Route 53. Há **três**, um em cada zona, independentes.

Um Enactor atrasou muito. Ele tinha conferido **no começo** que o seu plano era o mais novo. Quando enfim gravou, a conferência já estava vencida. Ao mesmo tempo, outro Enactor terminou um plano bem mais novo e foi fazer a **limpeza** dos antigos.

Imitamos essa ordem de fatos. É uma simplificação nossa:

```py corrida.py
def roda(confere_ao_gravar):
    planos = {110: "IPs de ontem", 145: "IPs de agora"}
    ativo = {"plano": 109}

    def grava(numero, quem):
        if confere_ao_gravar and numero <= ativo["plano"]:
            return print(f"  {quem}: desisto do {numero}, já existe o {ativo['plano']}")
        ativo["plano"] = numero
        print(f"  {quem}: gravei o plano {numero}")

    a = 110
    assert a > ativo["plano"]                       # o A confere aqui, e depois fica preso
    grava(145, "Enactor B")
    grava(a, "Enactor A")                           # o A volta, com a conferência vencida
    for velho in [n for n in planos if n < 145 - 30]:
        del planos[velho]                           # a limpeza do B
        print(f"  limpeza:   apaguei o plano {velho}")
    print("  endereço:", planos.get(ativo["plano"], "VAZIO"))

print("confere só no começo"); roda(False)
print("confere na hora de gravar"); roda(True)
```

O resultado:

```text saída
confere só no começo
  Enactor B: gravei o plano 145
  Enactor A: gravei o plano 110
  limpeza:   apaguei o plano 110
  endereço: VAZIO
confere na hora de gravar
  Enactor B: gravei o plano 145
  Enactor A: desisto do 110, já existe o 145
  limpeza:   apaguei o plano 110
  endereço: IPs de agora
```

O plano **ativo** foi apagado, e com ele todos os IPs. Pior: o sistema ficou em um estado que impedia qualquer Enactor de gravar outro plano. Foi preciso consertar **à mão**.

Esse defeito tem nome, *condição de corrida*, e existe no seu sistema também. No DynamoDB, a cura é a [escrita condicional](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb): "grave **se** a versão ainda for esta".

## Segunda onda: o colapso depois do conserto

O EC2 tem um programa, o DWFM, que mantém um **contrato** com cada máquina física, renovado a cada poucos minutos. A renovação usa o DynamoDB. Durante a falha, os contratos foram vencendo. Máquina sem contrato não recebe instância nova.

O DynamoDB voltou, e **todos** os contratos foram renovados ao mesmo tempo. A fila ficou tão longa que cada renovação vencia **antes de terminar** e voltava para o fim da fila. Muito trabalho, nenhum progresso. Com números inventados:

```py colapso.py
from collections import deque

def recupera(maquinas, por_rodada, prazo, freio=None):
    espera = deque(range(maquinas))
    fila, prontas = deque(), 0
    for rodada in range(1, 2001):
        while espera and (freio is None or len(fila) < freio):
            fila.append((espera.popleft(), rodada))          # entra na fila com a hora marcada
        for _ in range(min(por_rodada, len(fila))):
            m, entrou = fila.popleft()
            if rodada - entrou >= prazo: espera.append(m)    # gastou o esforço, e já tinha vencido
            else: prontas += 1
        if prontas == maquinas:
            return f"todas prontas na rodada {rodada}"
    return f"desistimos na rodada {rodada}: {prontas} de {maquinas} prontas"

print("300 máquinas, sem freio:  ", recupera(300, 10, 50))
print("9.000 máquinas, sem freio:", recupera(9000, 10, 50))
print("9.000 máquinas, com freio:", recupera(9000, 10, 50, freio=400))
```

O resultado:

```text saída
300 máquinas, sem freio:   todas prontas na rodada 30
9.000 máquinas, sem freio: desistimos na rodada 2000: 500 de 9000 prontas
9.000 máquinas, com freio: todas prontas na rodada 900
```

Foi o que os engenheiros fizeram: às 4h14, **frearam** os pedidos e reiniciaram aos poucos os servidores do DWFM, o que esvaziou as filas. Às 5h28, todos os contratos estavam de pé. O comunicado diz que não havia procedimento pronto para aquela situação.

Um detalhe vale ouro: **as instâncias que já estavam ligadas não sofreram nada**. Só criar, e não manter, estava quebrado.

## Terceira onda: o teste de saúde nervoso

As máquinas novas nasciam, e a configuração de rede delas atrasava. O verificador de saúde do NLB punha essas máquinas em serviço antes de a rede chegar. O teste falhava, passava, falhava. Peças **saudáveis** entravam e saíam do DNS.

A confusão sobrecarregou o próprio verificador, que então disparou a **troca automática de zona** e tirou ainda mais capacidade boa. A cura foi desligar o automático às 9h36.

## Quem foi junto

- **Lambda**: erros em duas fases. A AWS freou filas e chamadas assíncronas para proteger as síncronas.
- **Login no console** com usuário do IAM falhou até 1h25. O **STS** falhou até 1h19, e de novo entre 8h31 e 9h59.
- **ECS, EKS e Fargate** não conseguiam subir contêineres.
- **Redshift, fora da us-east-1**: por um defeito, consultas com credenciais do IAM dependiam de uma API da Virgínia, e falharam em **todas** as regiões.
- **Suporte**: abrir e ver chamados ficou indisponível. O sistema trocou de região como previsto, mas uma peça passou a dar respostas **erradas**, e não erros.
- **Tabelas globais** do DynamoDB seguiram atendendo nas outras regiões, com a cópia da Virgínia atrasada.

## O que a AWS anunciou

1. Desligou a automação do DNS do DynamoDB **no mundo todo**, até corrigir a corrida e criar mais proteções.
2. Um **limite de velocidade** no NLB: quanto ele pode tirar do ar de uma vez.
3. Testes novos, que exercitam também a **recuperação** do DWFM.
4. Freio na fila da rede do EC2, conforme o tamanho da espera.

> [!atencao] "Saia da us-east-1"
>
> Mudar para São Paulo tira você de uma queda como esta, em boa parte. Não de todas: o IAM, o CloudFront e o Route 53 são administrados de lá. E a próxima queda pode ser na sua região. A pergunta útil é outra: **se a criação de recursos parar por um dia, o meu sistema segue atendendo?**
