> [!definicao]
>
> Uma **família de máquina** é um grupo de VMs com a mesma vocação: uso geral, processamento, memória, armazenamento ou GPU. Dentro dela, a **série** muda com a geração, e o **tipo** define o tamanho.

> [!analogia] A garagem
>
> O carro popular, o sedã, o caminhão e o carro de corrida andam na mesma rua. O erro não é comprar o "ruim". É usar **caminhão para ir à padaria** ou popular para fazer mudança.

## Como ler o nome

```text
n4 - standard - 4
│    │          └── 4 vCPUs
│    └── 4 GB de memória para cada vCPU
└── série N, 4ª geração
```

| Parte | Opções |
| --- | --- |
| Proporção | `highcpu` (2 GB por vCPU), `standard` (4 GB), `highmem` (8 GB) |
| Final da série | Nada = Intel, `D` = AMD, `A` = Arm (Axion) |

## O mapa

| Série | Vocação | Exemplo de uso | São Paulo, por mês |
| --- | --- | --- | --- |
| **E2** | Barata, com desempenho que varia | Teste, sites pequenos | `e2-medium`: 39 dólares |
| **N4** | Equilibrada, aceita tamanho sob medida | A maioria das aplicações | `n4-standard-2`: 105 dólares |
| **C4**, **C4A**, **C4D** | Desempenho alto e constante | Bancos, jogos, API movimentada | `c4a-standard-4`: 208 dólares |
| **M** e **X** | Memória enorme | SAP HANA | Sob consulta |
| **Z** | Muito disco local | Busca, bancos analíticos | Sob consulta |
| **A** e **G** | GPU | Treinar e servir modelos de IA | Sob consulta |

```ramos
Por onde começar?
É teste ou quase ninguém usa -> E2
Aplicação comum em produção -> N4
Mediu, e o processador é o gargalo -> C4 ou C4A
Falta memória, sobra processador -> highmem, ou tipo personalizado
Precisa de placa de vídeo -> G ou A
```

## Tamanho sob medida

A aplicação usa 2 vCPUs e 12 GB? Em vez de pagar por 4 vCPUs para ganhar memória:

```bash
gcloud compute instances create relatorios \
  --zone=southamerica-east1-a \
  --custom-vm-type=n4 --custom-cpu=2 --custom-memory=12GB \
  --image-family=debian-13 --image-project=debian-cloud \
  --subnet=loja-app --no-address
```

Tipos personalizados existem em algumas séries, como a N4 e a E2, e custam um pouco mais por unidade que os prontos.

## Arm vale a pena?

N4A e C4A usam o **Axion**, processador Arm criado pelo Google. Linguagens como Go, Java, Node.js e Python rodam sem mudar o código. O que muda é a **imagem do contêiner**, que precisa ser construída para `linux/arm64`.

> [!atencao] Uma peça sem versão Arm trava tudo
>
> Um agente de segurança, um driver ou uma biblioteca antiga pode não existir para Arm. Confira **todas** as peças antes de trocar.

> [!atencao] vCPU não é núcleo
>
> Nas máquinas Intel e AMD, em geral, uma vCPU é **metade** de um núcleo físico. Nas Arm, é um núcleo inteiro. Comparar preço por vCPU engana: compare o preço para fazer o **seu** trabalho.

> [!sim] Ouça a recomendação depois de uma semana
>
> O Google observa o uso e sugere um tamanho melhor, na lista de VMs. Trocar o tipo exige parar a máquina por um ou dois minutos.

> [!dominio]
>
> Nem toda série aceita qualquer disco. **N4 e C4 só usam Hyperdisk**. As mais antigas, como E2 e N1, usam principalmente Persistent Disk. Copiar um exemplo antigo com `pd-balanced` em uma N4 dá erro na criação.
