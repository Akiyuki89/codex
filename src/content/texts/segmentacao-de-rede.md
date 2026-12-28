> [!definicao]
>
> **Segmentar** é dividir a rede em partes e controlar a passagem entre elas. O contrário é a **rede plana**, em que toda máquina alcança todas as outras. A segmentação não evita a primeira invasão. Ela decide **até onde** a invasão chega.

> [!analogia] As comportas do navio
>
> O casco do navio é dividido em **compartimentos**. Se um fura, fecham-se as comportas, e a água fica em um só. O navio segue viagem, meio torto. Em um casco sem divisões, um furo pequeno afunda tudo. Há um detalhe: comporta que fica **sempre aberta**, porque “atrapalha a passagem”, não é comporta. É só uma parede com um buraco.

```animacao
comportas-do-navio-cy
```

## Comece por uma tabela, e não por equipamento

Quem precisa falar com quem? A da escola cabe em uma tela:

| De ↓ para → | Secretaria | Alunos | Boletim | Internet |
| --- | --- | --- | --- | --- |
| **Secretaria** | sim | não | porta 80 | 80 e 443 |
| **Alunos** | não | sim | não | 80 e 443 |
| **Servidores** | não | não | sim | não |

Tudo o que não está na tabela é **não**. Se alguém não sabe dizer por que uma linha existe, ela é a primeira candidata a sair.

## A tabela vira teste

Regra que ninguém testa se desfaz com o tempo. Guarde o combinado em um arquivo:

```text matriz.txt
secretaria 10.20.30.10 80 passa
aluno 10.20.30.10 80 nega
aluno 10.20.10.15 22 nega
aluno 198.51.100.80 80 passa
servidor 198.51.100.80 80 nega
```

Em cada rede, uma máquina tenta as suas linhas e compara:

```bash
while read de para porta quer; do
  nc -z -w1 "$para" "$porta" </dev/null && deu=passa || deu=nega
  [ "$deu" = "$quer" ] && s=ok || s=ERRADO
  echo "$s $de -> $para:$porta esperado=$quer obtido=$deu"
done < matriz.txt
```

```text
ok secretaria -> 10.20.30.10:80 esperado=passa obtido=passa
ok aluno -> 10.20.30.10:80 esperado=nega obtido=nega
ok aluno -> 10.20.10.15:22 esperado=nega obtido=nega
ok aluno -> 198.51.100.80:80 esperado=passa obtido=passa
ok servidor -> 198.51.100.80:80 esperado=nega obtido=nega
```

No laboratório, um só roteiro rodou cada linha na máquina certa. Agende o seu e avise quando aparecer `ERRADO`. Tanto faz se algo abriu ou se algo quebrou: os dois interessam.

## O que separar primeiro

| Prioridade | O quê | Por quê |
| --- | --- | --- |
| 1 | **Backup** | É o primeiro alvo de quem quer pedir resgate |
| 2 | **Administração**: painéis, switches, hipervisores | Quem chega ali controla o resto |
| 3 | Equipamentos **sem correção**: máquinas antigas, câmeras | Não dá para consertar, dá para isolar |
| 4 | O que atende a **internet** | É o mais exposto. A área dele se chama **DMZ** |
| 5 | Visitantes e aparelhos pessoais | Não precisam de nada interno |
| 6 | Bancos de dados | Só a aplicação fala com eles |

## Fazer sem parar a empresa

1. **Observe.** Use o [NetFlow](/conceitos/netflow-a-conta-de-telefone-da-rede) para descobrir quem fala com quem de verdade.
2. **Escreva a tabela** com os donos dos sistemas.
3. **Registre sem bloquear.** Troque o `drop` final por um log, e leia por alguns dias.
4. **Bloqueie** um segmento por vez, com um plano para voltar atrás.
5. **Teste sempre**, com a matriz.

## O sinal que só a rede dividida dá

Em uma rede plana, uma máquina que testa as vizinhas não passa por nenhum ponto de controle. Em uma rede dividida, cada tentativa bate em uma comporta e **deixa registro**. O log de negação entre segmentos costuma ter pouco barulho e muito valor:

```text
negado:  IN=lan.20 OUT=lan.10 SRC=10.20.20.31 DST=10.20.10.15 PROTO=TCP DPT=22
```

## E o Zero Trust?

***Zero Trust*** é a ideia de que **estar na rede não prova nada**. Cada acesso confere a pessoa e o aparelho, venha de onde vier. O texto de referência é o [NIST SP 800-207](https://csrc.nist.gov/pubs/sp/800/207/final). Ele não aposenta a segmentação. As duas se somam: a comporta segura a água, e o crachá confere quem abre a porta.

- [ ] A tabela existe, tem donos e uma data de revisão
- [ ] O backup não é alcançado a partir das estações de trabalho
- [ ] A administração sai de uma rede própria, com dois fatores
- [ ] A negação entre segmentos gera alerta

> [!nao] Criar vinte VLANs e ligar todas com “permitir tudo”
>
> O desenho fica lindo e a proteção é zero. Medimos isso no artigo de [VLANs](/conceitos/roteadores-switches-e-vlans): sem regra, o aluno chegava ao servidor. Três segmentos com regra valem mais do que vinte sem.

> [!atencao] Descubra o caminho escondido
>
> Um servidor com duas placas, uma em cada segmento, é um túnel que ninguém desenhou. O mesmo vale para uma máquina com VPN de outro fornecedor. Procure por elas ao fazer o inventário.
