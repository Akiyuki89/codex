> [!definicao]
>
> Ficar **preso** (*lock-in*) é não conseguir mudar de fornecedor sem um custo que assusta. Ele não é ruim por si: usar bem uma plataforma prende um pouco. Ruim é não saber **quanto**.

> [!analogia] A tomada padrão
>
> O eletricista oferece duas opções. Tomada comum, em que qualquer aparelho encaixa. Ou uma exclusiva da marca, mais bonita, com luzinha, que só aceita os aparelhos dela. Para a geladeira, que fica quinze anos no lugar, a comum. Para a luz do jardim, a da marca facilita a vida, e trocá-la um dia custa uma tarde.

```animacao
tomada-padrao-aws
```

## O que prende, do menos ao mais

| Peça | O que aconteceria na saída | Prende |
| --- | --- | --- |
| Contêiner no ECS, ou servidor | A imagem roda em qualquer lugar. Muda a configuração | Pouco |
| PostgreSQL ou MySQL no RDS | `pg_dump` e carga | Pouco |
| Arquivos no S3 | Muitos serviços falam o mesmo protocolo | Pouco. O peso é o volume |
| SQS e SNS | Trocar por outra fila. Dias de trabalho | Médio |
| Lambda | O código vai, e os eventos ao redor, não | Médio |
| Cognito | As **senhas não saem**. Todos redefinem | Bastante |
| DynamoDB | Os dados saem; o desenho das consultas, não | Bastante |
| Step Functions, EventBridge | Redesenhar os fluxos | Bastante |
| Regras do IAM | Refazer do zero, em qualquer destino | Bastante |

E há o que não está na tabela: o que o **time** sabe. Três anos de prática numa plataforma são o maior custo de troca, e ninguém os lança na planilha.

## Meça o seu

Conte onde o código fala direto com a AWS. Num projeto de exemplo:

```bash
echo "arquivos no projeto: $(find src -name '*.js' | wc -l)"
echo "falam com a AWS:"
grep -rl '@aws-sdk' src | sort
```

```text saída
arquivos no projeto: 5
falam com a AWS:
src/pedidos/estoque.js
src/portas/arquivos.js
src/portas/fila.js
```

Dois estão em `portas/`, que é o lugar certo: uma camada fina, com funções como `guardar(arquivo)`. Trocar de fornecedor é reescrever essa pasta. O terceiro, `pedidos/estoque.js`, mistura regra de negócio com DynamoDB, e é por ele que a saída começaria a doer.

Não crie camadas para **tudo**. Uma por serviço, com as operações que você usa, e mais nada.

## Quanto custa tirar os dados

```py saida.py
def internet(gb):
    livre, total = 100, 0.0
    gb = max(0, gb - livre)
    for faixa, preco in [(10_240, 0.15), (40_960, 0.138), (102_400, 0.126), (float("inf"), 0.114)]:
        parte = min(gb, faixa); total += parte * preco; gb -= parte
    return total
for tb in (0.5, 5, 50, 200):
    print(f"{tb:>5} TB pela internet: US$ {internet(tb * 1024):>9,.0f}".replace(",", "x").replace(".", ",").replace("x", "."))
```

```bash
python3 saida.py
```

```text saída
  0,5 TB pela internet: US$        62
    5 TB pela internet: US$       753
   50 TB pela internet: US$     7.175
  200 TB pela internet: US$    25.916
```

São os preços de São Paulo em 1º de janeiro de 2027. Para a maioria dos sistemas, é menos que um mês de trabalho de uma pessoa: o que prende quase nunca é isso.

E há uma isenção. Quem vai **sair** da AWS pode pedir ao suporte um crédito da transferência, antes de começar. Depois de aprovado, há um prazo de **180 dias** para levar tudo. Não cobre CloudFront, Direct Connect nem Global Accelerator, e a AWS pode pedir detalhes. Clientes na União Europeia têm condições próprias, por causa da lei de lá.

## Hábitos que mantêm a porta aberta

```arvore
porta-aberta
├── dados # backup em formato aberto (pg_dump, Parquet, CSV), fora da AWS
├── infraestrutura # em Terraform. Não roda igual em outro lugar, mas documenta tudo
├── programa # contêiner, configuração por variável de ambiente
├── dominio # registrado fora, no seu nome, com acesso seu
├── identidade # o e-mail da conta é da empresa, e não de quem montou
└── ensaio # uma vez por ano, subir o sistema em outro lugar
```

O primeiro é o que mais protege, e contra mais coisas: conta invadida, conta suspensa, erro de alguém. Uma cópia semanal do banco num armazenamento de **outro** fornecedor custa poucos dólares:

**A cópia de domingo**

```fluxo
Tarefa agendada roda pg_dump
Cifra com uma chave que não mora só na AWS
Envia a outro provedor
Uma vez por trimestre, restaura em branco | e alguém confere se abre
```

## Duas nuvens ao mesmo tempo?

```ramos
Devo rodar em duas nuvens?
Para "não depender de ninguém" -> Não. Você passa a depender das duas, e a usar só o que as duas têm
Um serviço é muito melhor na outra, como um modelo de IA -> Sim, para aquela peça
Norma exige plano de saída documentado -> Documente e ensaie. Não precisa manter as duas ligadas
Um cliente grande exige estar na nuvem dele -> Sim, com o programa em contêiner
Medo de uma região cair -> Duas zonas, e depois duas **regiões** da mesma nuvem
```

## Se for sair mesmo

Vale o mesmo roteiro da entrada: [inventário](/conceitos/avaliar-o-que-migrar-primeiro-na-aws), [ondas](/conceitos/migrar-em-ondas-na-aws), [virada com volta](/conceitos/virada-e-plano-de-volta-na-aws). Peça o crédito **antes** de mover o primeiro GB. No fim, apague os recursos, espere uma fatura zerada e só então feche a conta. Ela fica 90 dias em espera antes de sumir de vez.

> [!nao] O compromisso também prende
>
> Um Savings Plan de três anos continua sendo cobrado se você sair no segundo mês. Se há chance real de mudança, compromissos de um ano, e para a parte mínima.

> [!atencao] O medo também tem preço
>
> Evitar todo serviço próprio da AWS "para não ficar preso" é pagar pela nuvem e usá-la como um servidor alugado. Use o que economiza meses de trabalho, anote o que seria preciso para trocar, e siga.
