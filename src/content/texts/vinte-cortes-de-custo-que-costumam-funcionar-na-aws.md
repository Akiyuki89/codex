> [!definicao]
>
> Estes vinte cortes aparecem em quase toda conta da AWS. Cada um vem com uma **conta feita** para um caso de exemplo, em São Paulo. O seu número será outro. A ordem costuma ser a mesma.

> [!analogia] A caça aos vazamentos
>
> A conta de água veio alta. A Jandira não começa tomando banho frio. Primeiro procura a **torneira pingando** no quintal que ninguém usa. Depois troca a descarga antiga. Depois fecha a água da casa dos fundos, vazia. Só no fim ela negocia um plano com a companhia. Banho continua quente.

```animacao
caca-aos-vazamentos-aws
```

## A lista, com a conta

```py cortes.py
H = 730
C = [  # grupo, corte, antes, depois, em US$ por mês
 ("apagar",   "discos soltos, 500 GB",                     500 * .152, 0),
 ("apagar",   "cópias velhas, de 2 TB para 300 GB",        2000 * .068, 300 * .068),
 ("apagar",   "3 balanceadores sem ninguém atrás",         3 * H * .034, 0),
 ("apagar",   "10 endereços IPv4 parados",                 10 * H * .005, 0),
 ("apagar",   "versões antigas no S3, 2 TB",               2000 * .0405, 0),
 ("desligar", "teste só em horário comercial",             327.06, 140.77),
 ("desligar", "banco de teste sem Multi-AZ",               H * .275, H * .137),
 ("desligar", "EKS em versão antiga, suporte estendido",   H * .5, H * .1),
 ("caminho",  "S3 por endpoint, e não pelo NAT, 3 TB",     3000 * .093, 0),
 ("caminho",  "menos log: de 600 para 150 GB",             600 * .9, 150 * .9),
 ("caminho",  "saída de 2 TB pelo CloudFront",             1900 * .15, 1000 * .11),
 ("caminho",  "API REST para API HTTP, 50 milhões",        50e6 * 4.25e-6, 50e6 * 1.59e-6),
 ("tamanho",  "4 m7g.large folgadas viram t4g.medium",     4 * H * .1301, 4 * H * .0536),
 ("tamanho",  "disco gp2 para gp3, 1 TB",                  1000 * .19, 1000 * .152),
 ("tamanho",  "fotos antigas no S3 Glacier Instant, 5 TB", 5000 * .0405, 5000 * .0083),
 ("trocar",   "Fargate x86 para ARM, 10 vCPU e 20 GB",     H * (10 * .0696 + 20 * .0076), H * (10 * .0557 + 20 * .00612)),
 ("trocar",   "6 m7i.large viram m7g.large",               6 * H * .16065, 6 * H * .1301),
 ("trocar",   "Lambda para ARM, 20 milhões de GB-s",       20e6 * 1.66667e-5, 20e6 * 1.33334e-5),
 ("comprar",  "fila noturna em Spot, 1.200 h de m7g",      1200 * .1301, 1200 * .1301 * .62 * 1.05),
 ("comprar",  "plano de 1 ano para 6 m7g.large",           6 * H * .1301, 6 * H * .0806)]
ultimo = ""
for i, (g, nome, a, d) in enumerate(C, 1):
    if g != ultimo: print(f"\n{g.upper()}"); ultimo = g
    print(f"{i:3}. {nome:44}{a:6.0f} → {d:4.0f}   -{a - d:4.0f}")
print(f"\nsoma do exemplo: US$ {sum(a - d for *_, a, d in C):,.0f} por mês".replace(",", "."))
```

```text US$ por mês: antes, depois e diferença

APAGAR
  1. discos soltos, 500 GB                           76 →    0   -  76
  2. cópias velhas, de 2 TB para 300 GB             136 →   20   - 116
  3. 3 balanceadores sem ninguém atrás               74 →    0   -  74
  4. 10 endereços IPv4 parados                       36 →    0   -  36
  5. versões antigas no S3, 2 TB                     81 →    0   -  81

DESLIGAR
  6. teste só em horário comercial                  327 →  141   - 186
  7. banco de teste sem Multi-AZ                    201 →  100   - 101
  8. EKS em versão antiga, suporte estendido        365 →   73   - 292

CAMINHO
  9. S3 por endpoint, e não pelo NAT, 3 TB          279 →    0   - 279
 10. menos log: de 600 para 150 GB                  540 →  135   - 405
 11. saída de 2 TB pelo CloudFront                  285 →  110   - 175
 12. API REST para API HTTP, 50 milhões             212 →   80   - 133

TAMANHO
 13. 4 m7g.large folgadas viram t4g.medium          380 →  157   - 223
 14. disco gp2 para gp3, 1 TB                       190 →  152   -  38
 15. fotos antigas no S3 Glacier Instant, 5 TB      202 →   42   - 161

TROCAR
 16. Fargate x86 para ARM, 10 vCPU e 20 GB          619 →  496   - 123
 17. 6 m7i.large viram m7g.large                    704 →  570   - 134
 18. Lambda para ARM, 20 milhões de GB-s            333 →  267   -  67

COMPRAR
 19. fila noturna em Spot, 1.200 h de m7g           156 →  102   -  54
 20. plano de 1 ano para 6 m7g.large                570 →  353   - 217

soma do exemplo: US$ 2.972 por mês
```

A soma junta casos de exemplo. Nenhuma conta tem os vinte ao mesmo tempo.

## Apagar: o que ninguém usa

Comece por aqui. Não há o que testar no sistema, porque o sistema não usa.

1. **Discos soltos.** Tire uma [foto](/conceitos/snapshots-do-ebs), espere um mês, apague a foto.
2. **Cópias velhas.** Uma regra de [ciclo de vida](/conceitos/aws-backup) em vez de mutirão. Confira antes o prazo que a lei pede.
3. **Balanceadores vazios.** Procure os que não têm alvo saudável há semanas.
4. **Endereços parados.** O endereço cobra usado ou não.
5. **Versões antigas no S3.** Com versionamento, apagar **não** apaga. Crie regra para versões antigas e para envios interrompidos.

```bash achar.sh
aws ec2 create-volume --availability-zone sa-east-1a --size 500 --volume-type gp3 >/dev/null
aws ec2 allocate-address --domain vpc >/dev/null

echo "discos soltos, em GB:"
aws ec2 describe-volumes --filters Name=status,Values=available --query 'Volumes[].Size' --output text
echo "endereços parados:"
aws ec2 describe-addresses --query 'length(Addresses[?AssociationId==null])'
```

```text a busca dos itens 1 e 4, no emulador
discos soltos, em GB:
500
endereços parados:
1
```

## Desligar: o que é usado às vezes

6. **Teste à noite.** Passo a passo em [desligar fora do horário](/conceitos/desligar-fora-do-horario-na-aws).
7. **Teste com reserva.** Multi-AZ dobra o preço do banco. Em teste, ligue só para ensaiar a troca.
8. **EKS antigo.** Depois do prazo, o controle custa cinco vezes mais. Atualizar também é segurança.

## Caminho: dado que anda à toa

9. **NAT até o S3.** O [endpoint gratuito](/conceitos/gateway-endpoints-na-aws) é uma mudança na tabela de rotas.
10. **Log.** Baixe o nível, amostre o que é normal, guarde **todo** erro e defina o prazo.
11. **CloudFront na saída.** Conta com 100 GB gratuitos de um lado e 1 TB do outro.
12. **API HTTP.** Confira antes se você usa chave por cliente, validação ou cache da REST.

## Tamanho: o que sobra

13. **Máquinas folgadas.** [Pico e memória](/conceitos/achar-maquinas-grandes-demais-na-aws), um degrau por vez.
14. **gp2 para gp3.** Troca com o disco em uso. Confira a velocidade: gp2 grande tinha mais que o básico do gp3.
15. **Arquivo frio.** Para foto que quase ninguém abre. Ler custa US$ 0,03 por GB, e há mínimo de 90 dias. Se o acesso for incerto, use o *Intelligent-Tiering*.

## Trocar: a mesma coisa, mais barata

16. **Fargate em ARM.** Muda a imagem. Linguagem interpretada costuma passar direto; biblioteca nativa, teste.
17. **EC2 em ARM.** Idem, com mais cuidado: agentes e programas de terceiros.
18. **Lambda em ARM.** Uma opção na função. Meça, porque algumas tarefas ficam mais lentas.

## Comprar: por último

19. **[Spot](/conceitos/instancias-spot-na-aws)** para o que pode repetir.
20. **[Savings Plan](/conceitos/savings-plans-e-instancias-reservadas-na-aws)** para o piso que sobrou depois dos dezenove anteriores.

Comprar o plano primeiro congela o desperdício por um ano.

## O que não cortar

| Parece gordura | É |
|---|---|
| Segunda zona | o que segura a loja em pé |
| Cópia em outra conta | o que salva de [sequestro de dados](/conceitos/backup-a-prova-de-sequestro-de-dados-na-aws) |
| CloudTrail | a única forma de saber quem fez |
| Alarmes | US$ 0,135 cada um, em São Paulo |
| Ambiente de teste | mais barato que testar em produção |

> [!atencao] Economizou e não contou
>
> O corte do log tirou US$ 405 por mês, e em março ninguém conseguiu explicar uma fraude: a linha que provava foi cortada junto. Antes de cada corte, pergunte a quem **usa**: "se isto sumir, o que você deixa de conseguir fazer?". Anote o corte, a data e como desfazer.
