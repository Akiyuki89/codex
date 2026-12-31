> [!definicao]
>
> Revisar infraestrutura é diferente de revisar código comum: o que importa é o **efeito**, e ele está no **plano**. O código diz a intenção; o plano diz o que vai acontecer.

> [!analogia] A bula e a receita
>
> O médico escreveu a receita. O farmacêutico confere: a dose, a **interação com outro remédio**, a alergia. Ele não discute a letra do médico. Pergunta o que **acontece com o paciente**.

```animacao
farmaceutico-confere-terraform
```

## A ordem certa

**Cinco minutos bem usados**

```fluxo
Leia a descrição: por que esta mudança?
Vá para a última linha do plano: quantos serão apagados?
Leia cada "must be replaced" e "will be destroyed"
Só então leia o código
Pergunte: como se desfaz?
```

## Os sinais de perigo

| No plano | Pergunte |
| --- | --- |
| `must be replaced` em banco, disco ou fila | E os dados? |
| `will be destroyed` que a descrição não cita | Isso é esperado? |
| `0.0.0.0/0` | Precisa mesmo ser o mundo inteiro? |
| `"Action": "*"` ou `"Resource": "*"` | Dá para ser mais específico? |
| Mais de 20 mudanças | Dá para dividir? |
| `(known after apply)` em um nome | De onde vem? |
| Mudança que ninguém pediu | Alguém mexeu [por fora](/conceitos/desvio-de-configuracao)? |

## Uma conversa de verdade

```text o plano
  # aws_db_instance.loja must be replaced
      ~ storage_encrypted = false -> true # forces replacement
```

**Autora:** só liguei a criptografia, o Trivy pediu.

**Revisor:** esse campo recria o banco. Ele nasce vazio. O caminho é tirar uma cópia, criar uma cópia criptografada dela e restaurar. Vamos planejar uma janela?

O código tinha **uma linha**, correta e bem-intencionada. O perigo só aparecia no plano.

## Uma boa descrição

```text modelo de pull request
## O que muda
Aumenta o banco da loja de 20 GB para 50 GB.

## Por quê
Está em 85% e cresce 1 GB por dia.

## Efeito
Sem parada. O plano mostra 1 to change.

## Como desfazer
Não dá para diminuir o disco. Se der errado, seguimos com 50 GB.
```

A última parte é a mais valiosa. “Não dá para desfazer” muda o cuidado de todo mundo.

## O que não discutir

Alinhamento, ordem dos blocos, aspas: `fmt` e [TFLint](/conceitos/tflint) decidem. A atenção das pessoas é cara; gaste com o que só elas enxergam.

> [!sim] Peça ajuda de quem é dono
>
> Mudou o banco? Alguém de dados deve olhar. O arquivo CODEOWNERS chama a pessoa sozinho.

> [!nao] “LGTM” sem abrir o plano
>
> É a assinatura em um cheque em branco. Se não há tempo para ler, diga, e deixe para outra pessoa.

> [!atencao] Plano velho engana
>
> O plano foi feito ontem, e hoje outra mudança entrou. Peça para gerar de novo antes de aprovar, ou exija o branch em dia com a `main`.
