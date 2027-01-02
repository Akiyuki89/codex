> [!definicao]
>
> Uma **onda** é um grupo de sistemas que muda na mesma janela. Migrar em ondas é dividir a mudança em viagens pequenas, cada uma completa.

> [!analogia] A travessia de barco
>
> O barco leva oito, e há trinta pessoas. Ninguém tenta pôr todas de uma vez. Mas também não se embarca a mãe numa viagem e o bebê na outra. Primeiro atravessam quatro adultos que nadam bem, e avisam: "há uma pedra à esquerda". Nas viagens seguintes, todos já sabem da pedra.

```animacao
travessia-de-barco-aws
```

## Quem viaja com quem

O critério é a **conversa**. Um sistema na AWS que consulta mil vezes por minuto um banco no escritório ganha alguns milissegundos em cada consulta, e uma tela que abria em meio segundo passa a levar cinco. Este programa junta, pelas ligações pesadas do [inventário](/conceitos/avaliar-o-que-migrar-primeiro-na-aws), os que não podem se separar:

```py ondas.py
# (quem chama, quem é chamado, chamadas por minuto)
ligacoes = [("loja", "mysql", 900), ("relatorios", "mysql", 300), ("loja", "redis", 2000),
            ("estoque", "postgres", 400), ("loja", "estoque", 6), ("site", "loja", 2),
            ("financeiro", "estoque", 1), ("intranet", "financeiro", 3)]
LIMITE = 50

grupo = {}
def raiz(x):
    grupo.setdefault(x, x)
    while grupo[x] != x: x = grupo[x]
    return x
for a, b, n in ligacoes:
    ra, rb = raiz(a), raiz(b)
    if n >= LIMITE: grupo[ra] = rb

juntos = {}
for s in grupo: juntos.setdefault(raiz(s), []).append(s)
ordem = sorted(juntos.values(), key=lambda g: (len(g), sum(n for a, b, n in ligacoes if a in g or b in g)))
for i, g in enumerate(ordem, 1):
    fora = [f"{a}->{b}" for a, b, n in ligacoes if (a in g) != (b in g)]
    print(f"onda {i}: {', '.join(sorted(g)):<30} ligações que cruzam: {', '.join(fora)}")
```

```bash
python3 ondas.py
```

```text saída
onda 1: site                           ligações que cruzam: site->loja
onda 2: intranet                       ligações que cruzam: intranet->financeiro
onda 3: financeiro                     ligações que cruzam: financeiro->estoque, intranet->financeiro
onda 4: estoque, postgres              ligações que cruzam: loja->estoque, financeiro->estoque
onda 5: loja, mysql, redis, relatorios ligações que cruzam: loja->estoque, site->loja
```

As ligações que **cruzam** vão funcionar pela [VPN](/conceitos/aws-site-to-site-vpn) enquanto as duas casas existirem. Seis chamadas por minuto suportam o atraso. Novecentas, não.

## O peso do atraso

```bash
python3 -c '
for consultas in (3, 40, 300):
    print(f"tela com {consultas:>3} consultas: mesma zona {consultas*0.5:>5.0f} ms | pela VPN, 15 ms cada {consultas*15:>5} ms")'
```

```text saída
tela com   3 consultas: mesma zona     2 ms | pela VPN, 15 ms cada    45 ms
tela com  40 consultas: mesma zona    20 ms | pela VPN, 15 ms cada   600 ms
tela com 300 consultas: mesma zona   150 ms | pela VPN, 15 ms cada  4500 ms
```

Meça a sua ida e volta com `ping` pela VPN e troque o 15.

## A onda zero

Antes de qualquer sistema, a casa precisa de água e luz:

```arvore
base # feita uma vez, em código
├── contas # produção, teste, registros e segurança separadas
├── rede # VPC com 3 zonas, faixas que não batem com as do escritório
├── vpn # as duas casas se falam
├── acesso # login único, com segundo fator
├── registros # CloudTrail e logs num lugar só
└── orcamento # alerta por conta
```

Os detalhes: [contas](/conceitos/aws-organizations), [VPC com 3 AZs](/conceitos/passo-a-passo-vpc-com-3-azs) e [faixas de endereços](/conceitos/planejar-os-enderecos-na-aws). Pular a onda zero é o atalho que mais custa: tudo que subir sem ela precisará mudar de conta ou de rede depois.

## O ciclo de cada onda

**Duas a quatro semanas**

```fluxo
Preparar | acessos, tamanhos, regras de rede, teste de dependências
Copiar | replicação ligada, sem ninguém usar
Ensaiar | cópia de teste, cronômetro, lista de defeitos
Virar | roteiro com hora limite
Observar | duas semanas
Desligar o antigo | e anotar o que mudar no método
```

O penúltimo passo tem data, e o último é obrigatório. Onda que não desliga o antigo **não terminou**, e continua cobrando.

## Que tamanho

Na primeira, um ou dois sistemas. O ritmo cresce depois que o método para de mudar. Duas ondas podem correr juntas, uma ensaiando enquanto a outra observa. Três, com um time pequeno, viram três pela metade.

```ramos
Este sistema entra em que onda?
Poucas ligações, parada tolerável -> Nas primeiras
Cheio de ligações pesadas -> Junto com todos eles, numa onda só, no meio
O que traz o dinheiro -> Depois de ao menos duas ondas bem-sucedidas
Não vale a pena levar -> Em nenhuma. Retire ou Retain
Perto do Natal ou do balanço -> Em nenhuma dessas semanas
```

> [!nao] O último servidor
>
> O que sobra no escritório no fim costuma ser o mais esquisito: um leitor de crachá, um programa com chave física. Decida sobre ele **cedo**, porque é ele que mantém a sala, o link e a VPN ligados.

> [!atencao] Ondas por andar, e não por conversa
>
> Agrupar pelo time dono ou pela prateleira do servidor é cômodo para a planilha, e separa a loja do banco dela. O agrupamento vem da rede. O organograma só ajuda a saber para quem ligar.
