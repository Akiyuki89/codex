> [!definicao]
>
> Uma **árvore de ataque** é um desenho que começa pelo **que não pode acontecer** e desce pelos **caminhos** que levariam até lá. Serve para ver, de uma vez, onde um controle fecha **muitos** caminhos, e onde fecha só um.

> [!analogia] O pote de biscoito no alto do armário
>
> O **pote de biscoito** está no alto. Como a Lia chegaria nele? Subindo na cadeira, **ou** pedindo à irmã mais alta, **ou** esperando alguém deixá-lo na mesa. Para a cadeira, precisa da cadeira **e** de ninguém na cozinha. Trancar o armário resolve? Só se o pote não ficar **na mesa** toda tarde.

```animacao
pote-de-biscoito-cy
```

## A raiz: uma nota mudada sem permissão

```ramos
Mudar uma nota sem permissão (basta um galho)
  Usar a conta de um professor (basta um)
    Senha reaproveitada de outro site: esforço 1
    Sessão aberta no computador da sala: esforço 1
    Recuperação de conta por telefone: esforço 2
  Explorar o portal (precisa dos dois)
    Achar rota sem checagem de papel: esforço 3
    Ter uma conta de aluno: esforço 1
  Alterar direto no banco (precisa dos dois)
    Entrar na rede interna: esforço 4
    Obter a senha do banco: esforço 4
```

As notas de esforço são estimativas da equipe, de 1, fácil, a 5, muito difícil. Repare que nenhum galho explica **como** se faz. Não precisa. O desenho serve para escolher a defesa.

## A conta

- Em um galho **OU**, vale o filho **mais fácil**.
- Em um galho **E**, os esforços se **somam**.

Escrevemos isso em poucas linhas de Python:

```py arvore.py (trecho)
def caminho(no, ajuste):
    if "ramos" not in no:
        return ajuste.get(no["meta"], no["esforco"]), [no["meta"]]
    filhos = [caminho(f, ajuste) for f in no["ramos"]]
    if no["tipo"] == "OU":
        return min(filhos, key=lambda x: x[0])
    return sum(f[0] for f in filhos), [m for f in filhos for m in f[1]]
```

Depois, simulamos dois controles: passkey obrigatória para professores, e sessão curta com nova confirmação ao lançar nota.

```text
hoje: esforço 1, por Senha reaproveitada de outro site
com os controles: esforço 2, por Recuperação de conta por telefone
```

## O que a segunda linha ensina

Fechamos os dois caminhos mais fáceis, e o esforço subiu só de **1 para 2**. O caminho mudou para a **recuperação por telefone**, que ninguém tinha discutido na reunião.

Sem a árvore, a escola compraria a passkey e ficaria tranquila. Com ela, percebe que o dinheiro só rende se a recuperação também mudar: ligar de volta para o número cadastrado, ou exigir presença.

Repare também no galho do banco, com esforço 8. É o que mais aparece em filmes, e o último a merecer verba **neste** caso.

## Fazer a sua

**Em uma hora, com post-its**

```fluxo
Escreva o que não pode acontecer
Pergunte: de que jeitos isso poderia acontecer?
Marque OU ou E em cada divisão
Dê uma nota de esforço para cada ponta
Ache o caminho mais fácil
Escolha um controle, ajuste a nota e repita
Pare quando o mais fácil já for difícil o bastante
```

Além do esforço, há outras notas úteis:

| Nota | Pergunta |
| --- | --- |
| Custo | Quanto dinheiro exige? |
| Habilidade | Um aluno curioso consegue? |
| Barulho | **Nós** perceberíamos? |
| Acesso | Precisa estar dentro da escola? |

A terceira é a favorita de quem defende. Um caminho fácil e **silencioso** é pior do que um fácil e barulhento.

## STRIDE ou árvore?

| | [STRIDE](/conceitos/modelagem-de-ameacas-com-stride) | Árvore |
| --- | --- | --- |
| Começa | Pelas **partes** do sistema | Pelo **desastre** |
| Responde | O que esquecemos? | Qual o caminho mais fácil? |
| Bom para | Função nova | O que mais tememos |

As duas se completam. O STRIDE encontra ameaças, e as piores ganham uma árvore.

- [ ] A raiz é um acontecimento, como “nota mudada”, e não um tema, como “hackers”
- [ ] Há galhos com pessoas e papel, e não só com computadores
- [ ] Refiz a conta depois de escolher os controles

> [!nao] Transformar a árvore em manual
>
> Se um galho traz comandos e nomes de ferramentas, ele ajuda mais quem ataca. Fique no nível “obter a senha do banco”. E guarde o desenho como documento **restrito**: é um mapa das suas fraquezas.

> [!atencao] Nota precisa é ilusão
>
> Discutir se o esforço é 2 ou 3 não leva a lugar nenhum. O valor está na **ordem** e na conversa. Se duas pessoas deram 1 e 5 para o mesmo galho, uma delas sabe algo que a outra não sabe. Pergunte.
