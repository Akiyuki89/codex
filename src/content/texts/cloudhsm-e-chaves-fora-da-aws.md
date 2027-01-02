> [!definicao]
>
> Um **HSM** é um equipamento feito para guardar chaves: cifra por dentro e destrói o segredo se for violado. O [KMS](/conceitos/chaves-gerenciadas-pela-aws-e-por-voce) já usa HSMs, divididos entre os clientes. O **CloudHSM** dá um **só seu**. E o **XKS** deixa a chave **fora** da AWS, no seu equipamento.

> [!analogia] A geladeira do remédio
>
> A farmácia guarda a insulina de todos na geladeira dela, com registro e alarme. Dá para **trazer** o frasco de casa e deixar lá. Dá para **alugar** uma geladeira só sua, e aí a limpeza e a conta são suas. E dá para deixar em **casa** e a farmácia ligar a cada dose: se faltar luz na sua casa, não há remédio.

```animacao
geladeira-do-remedio-aws
```

## Os quatro degraus

| | KMS comum | Material importado | CloudHSM | XKS, chave externa |
| --- | --- | --- | --- | --- |
| Quem gera | A AWS | **Você** | Você | Você |
| Onde mora | HSM da AWS | HSM da AWS, com cópia sua | HSM **só seu**, na AWS | **Fora** da AWS |
| A AWS consegue usar sem você? | Só a seu pedido | Só a seu pedido | Não administra as chaves | Não |
| Quem cuida da disponibilidade | AWS | Você guarda a cópia | **Você** | **Você** |
| Funciona com S3, EBS… | Sim | Sim | Sim, ligado ao KMS | Sim, com limites |
| Preço de partida | US$ 1 por mês | US$ 1 por mês | Milhares por mês | US$ 1 mais o seu HSM |

## Material importado (BYOK)

Você gera a chave em casa e a entrega ao KMS. Ganha duas coisas: a prova de como ela foi gerada e o poder de **apagar o material na hora**, sem a espera de 7 dias, ou com data para vencer.

O preço é que **a cópia é sua**. Material vencido e cópia perdida é dado perdido. A AWS não guarda outra.

## CloudHSM: um equipamento só seu

Você cria um **cluster**, com um HSM por zona, dentro da sua VPC. Ninguém da AWS administra os usuários nem as chaves. Os programas conversam com ele por PKCS#11, JCE ou OpenSSL.

```py conta.py
HORA = 2.72            # São Paulo, janeiro de 2027, por HSM
for hsms, uso in ((1, "testes"), (2, "produção, duas zonas")):
    print(f"{hsms} HSM, {uso:<22} US$ {hsms * HORA * 730:>8.2f} por mês")
print(f"{'KMS, 20 chaves':<29} US$ {20 * 1.00:>8.2f} por mês, mais os pedidos")
```

```bash
python3 conta.py
```

```text saída
1 HSM, testes                 US$  1985.60 por mês
2 HSM, produção, duas zonas   US$  3971.20 por mês
KMS, 20 chaves                US$    20.00 por mês, mais os pedidos
```

Faz sentido quando:

- A norma exige HSM **dedicado** ou que só você tenha os usuários dele.
- Um programa fala PKCS#11 e não há como mudar: assinatura de documentos, autoridade certificadora, banco com criptografia própria.
- O volume é tão alto que os pedidos do KMS passam do preço do equipamento. É raro: faça a conta.

Ligado ao KMS como *custom key store*, ele atende S3, EBS e os outros. Nesse modo, há um teto fixo de 1.800 pedidos por segundo.

## XKS: a chave nunca entra na AWS

**Ler um arquivo do S3 com chave externa**

```fluxo
S3 | Pede ao KMS para abrir a chave de dados
KMS | Liga para o seu proxy, pela internet ou pela VPC
Seu equipamento | Responde em até 250 milissegundos
S3 | Entrega o arquivo
```

Se a resposta demora ou a linha cai, o arquivo **não abre**. Todos os sistemas que dependem da chave param juntos. A AWS avisa disso na própria documentação e recomenda o XKS só quando a lei não deixa alternativa.

Em troca, você tem um interruptor de verdade: desligou a tomada, a AWS não lê mais nada, nem com ordem judicial.

## Como decidir

```ramos
O que o papel exige, palavra por palavra?
"Chaves em HSM certificado" -> KMS comum. Já é FIPS 140-3 nível 3
"Chave gerada pela empresa" -> Material importado
"HSM de uso exclusivo" -> CloudHSM
"Chave fora do provedor de nuvem" -> XKS
Ninguém sabe onde está escrito -> KMS comum, com chave sua
```

O primeiro ramo resolve a maioria dos pedidos. Peça o **texto** da exigência antes de gastar. "O cliente quer HSM" quase sempre quer dizer o que o KMS já entrega.

## O que se perde

- **Rotação automática**: só na chave comum gerada pelo KMS.
- **Serviços**: nem todos aceitam chave externa.
- **Sono**: backup do HSM, usuários dele, atualização e troca de equipamento passam a ser com você.

## Não esqueça os usuários do HSM

O CloudHSM tem a própria lista de usuários, fora do IAM. Perdeu a senha do administrador do HSM? A AWS **não recupera**. Guarde duas credenciais de administrador, em cofres diferentes, e teste a restauração de um backup uma vez por ano.

> [!nao] Soberania é mais do que a chave
>
> Se a preocupação é em que país e sob que lei está o dado, olhe antes a **região**, as regras de acesso da AWS e a nuvem soberana europeia. Chave externa resolve um pedaço do problema.

> [!atencao] O pior dos mundos
>
> Um CloudHSM com **um** HSM, em uma zona, sem ninguém treinado. Custa caro e é **menos** confiável do que o KMS de US$ 1. Se não dá para manter dois e uma equipe, não comece.
