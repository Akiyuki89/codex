> [!definicao]
>
> O **tamanho** (*SKU*) define quantos processadores, quanta memória e quais recursos a VM tem. O nome segue um código.

## Decifrar o nome

`Standard_D2as_v5` quer dizer:

| Pedaço | Significado |
| --- | --- |
| **D** | Família: uso geral, equilibrada |
| **2** | 2 vCPUs |
| **a** | Processador **A**MD |
| **s** | Aceita disco **p**remium |
| **v5** | Quinta geração |

Outras letras comuns: `p` é processador ARM, `d` tem disco temporário local, `l` tem **menos** memória, `m` tem **mais**.

> [!analogia] O tamanho da camiseta
>
> Ninguém compra uma GG "para garantir". Você veste, vê se serve e troca. Na nuvem, trocar leva **um reinício**.

## As famílias

| Família | Memória por vCPU | Para |
| --- | --- | --- |
| **B** | De 0,5 a 4 GiB | Uso baixo com picos: testes, site pequeno |
| **D** | 4 GiB | A maioria das aplicações |
| **E** | 8 GiB | Bancos e cache |
| **F** | 2 a 4 GiB | Processamento, jogos |
| **L** | 8 GiB, com disco local rápido | Bancos distribuídos |
| **N** | Varia, com **GPU** | IA e vídeo |

## A série B e os créditos

```animacao
caixa-de-creditos
```

A série B tem um uso base. Abaixo dele, **junta créditos**. Acima, **gasta**. Zerou? Ela fica presa no uso base, e a aplicação parece "misteriosamente lenta".

> [!atencao] Lentidão que passa sozinha
>
> VM da série B que fica lenta à tarde e volta a voar de madrugada: olhe a métrica **CPU Credits Remaining**. Se ela zera todo dia, a família certa é a D.

## Ver o que existe na sua região

```bash
az vm list-skus --location brazilsouth --size Standard_D2 --resource-type virtualMachines \
  --query "[].{nome:name, zonas:locationInfo[0].zones, bloqueio:restrictions[0].reasonCode}" --output table
```

`NotAvailableForSubscription` na coluna de bloqueio significa que a sua assinatura não pode usar aquele tamanho ali: escolha outro ou peça [cota](/conceitos/cotas-do-azure).

> [!dominio]
>
> Uma **vCPU** costuma ser meia CPU física (um *hyperthread*). Nas séries ARM, é um núcleo inteiro. Por isso, 2 vCPUs ARM podem render mais que 2 vCPUs comuns pelo mesmo preço. Só compare com **o seu** teste de carga.

> [!sim] Regra de partida
>
> Comece com `D2as_v5` em produção e `B2ats_v2` em testes. Com um mês de métricas, o **Azure Advisor** diz se sobrou.
