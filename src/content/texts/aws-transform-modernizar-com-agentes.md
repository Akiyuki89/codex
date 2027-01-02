> [!definicao]
>
> **AWS Transform** reúne **agentes de IA** para trabalhos longos de modernização: inventariar centenas de servidores, converter .NET antigo, explicar um programa em COBOL. Eles dividem o trabalho, executam e param para pedir decisões.

> [!analogia] Os ajudantes e o mestre de obras
>
> Chega uma turma de ajudantes rápidos. Medem a casa inteira numa tarde, listam o que está podre, trocam quarenta janelas iguais sem reclamar. O mestre de obras olha a **primeira** janela, corrige o prumo, e só então libera as outras trinta e nove. Sem ele, seriam quarenta janelas tortas, muito depressa.

```animacao
mestre-de-obras-aws
```

## Os quatro trabalhos

| Trabalho | O que o agente faz | Preço |
| --- | --- | --- |
| **VMware** | Lê o inventário, agrupa em ondas, traduz a rede para VPC e conduz a cópia com o [MGN](/conceitos/replicar-servidores-com-aws-mgn) | Sem cobrança do serviço |
| **Windows** | Leva .NET Framework para .NET atual em Linux, e SQL Server para Aurora PostgreSQL | Sem cobrança do serviço, com cota mensal de minutos no .NET |
| **Mainframe** | Documenta COBOL, separa por assunto, converte para Java | Sem cobrança do serviço |
| **Sob medida** | Repete uma mudança sua em muitos repositórios | US$ 0,035 por minuto de agente |

O que ele cria na sua conta (servidores, discos, bancos) você paga normalmente. Preços de janeiro de 2027.

## Como é o dia a dia

**Um projeto no AWS Transform**

```fluxo
Criar o espaço de trabalho | convidar quem decide
Ligar as fontes | inventário, repositório, planilha
O agente analisa e escreve um plano | você edita o plano
Aprovação | nada muda sem ela
O agente executa num ramo do Git | com compilação e testes
Pedido de revisão | o time lê, como leria o de um colega
```

Um detalhe para quem está no Brasil: nem todo tipo de projeto tem o espaço de trabalho em São Paulo. Em 2026 só o de mainframe tinha. Mas os servidores podem ter **qualquer região comercial como destino**, São Paulo incluído. Se o código ou o inventário têm restrição de sair do país, confira antes onde ele é processado.

## A versão sob medida

É a que interessa a um time pequeno. Você descreve uma mudança **uma vez**, e ele aplica em trinta projetos: atualizar a versão do Java, trocar uma biblioteca abandonada, passar do SDK antigo para o novo. Há receitas prontas, e dá para escrever a sua, em texto, com exemplos de antes e depois.

A página de preços traz casos reais de referência, em minutos de agente:

```py agente.py
casos = [("SDK em Node, 3 mil linhas", 20), ("versão do Java, 17 mil linhas", 72), ("versão do Python, 4 mil linhas", 37)]
for nome, minutos in casos:
    um = minutos * 0.035
    print(f"{nome:<31} 1 projeto US$ {um:>5.2f}   30 projetos US$ {um*30:>6.2f}".replace(".", ","))
```

```bash
python3 agente.py
```

```text saída
SDK em Node, 3 mil linhas       1 projeto US$  0,70   30 projetos US$  21,00
versão do Java, 17 mil linhas   1 projeto US$  2,52   30 projetos US$  75,60
versão do Python, 4 mil linhas  1 projeto US$  1,30   30 projetos US$  38,85
```

O dinheiro raramente é o obstáculo. Cobra-se o tempo de trabalho **mesmo quando o resultado não compila**, e os agentes trabalham em paralelo, então os minutos somam mais rápido que o relógio. Ponha um [aviso de orçamento](/conceitos/alertas-de-custo-com-aws-budgets).

## O que separa o sucesso do retrabalho

Os **testes**. Um agente que converte 17 mil linhas entrega algo que compila. Se ninguém tem como provar que o desconto de atacado continua dando o mesmo valor, a revisão vira leitura de 17 mil linhas.

```ramos
Seu projeto está pronto para um agente?
Tem testes do que importa -> Sim. Comece pelo menor repositório
Não tem testes -> Primeiro trabalho do agente: escrever testes do comportamento **atual**
Ninguém sabe a regra de negócio -> Peça a documentação antes da conversão, e valide com quem usa
São três arquivos -> Um assistente de código comum resolve
```

## O que mudou ao redor

O **Migration Hub** e o **Application Discovery Service** encerram em 31 de janeiro de 2027. Quem tem inventário lá deve exportar antes. O AWS Transform é o caminho indicado para avaliação e ondas.

## Comparando com fazer à mão

| | À mão | Agente, com revisão |
| --- | --- | --- |
| Mudança repetitiva em muitos lugares | Lenta, e cansa | O melhor caso |
| Regra de negócio escondida | Quem conhece, decide | Precisa de quem conhece |
| Consistência | Varia por pessoa | Igual em todos, inclusive o erro |
| Responsável pelo resultado | O time | **O time** |

> [!nao] O relatório já vale
>
> Mesmo sem converter nada, a análise de dependências e a documentação de um sistema antigo pagam a semana de preparação. Peça só isso na primeira vez.

> [!atencao] Erro em escala
>
> Uma interpretação errada aplicada a trinta repositórios são trinta defeitos iguais. Rode em **um**, leia linha por linha, ponha em produção, espere uma semana. Depois libere os outros.
