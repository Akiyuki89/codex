> [!definicao]
>
> **Emular um adversário** é repetir, de propósito e com autorização, os comportamentos de um grupo conhecido para ver se a defesa os enxerga. **Purple Team** é o nome da colaboração entre quem imita o ataque (*red*) e quem defende (*blue*), na mesma sala.

> [!analogia] O treino contra o próximo time
>
> O time reserva veste a camisa do adversário de sábado. Estudou os vídeos, sabe que eles cobram escanteio curto e atacam pela esquerda. No treino, repete exatamente isso. Ninguém quer ganhar dos titulares. Quer que, no sábado, nada seja novidade.

```animacao
treino-do-adversario
```

## Três coisas parecidas

| | Pergunta | Quem sabe que está acontecendo |
| --- | --- | --- |
| **Varredura de falhas** | que portas estão destrancadas? | todos |
| **Teste de invasão** | dá para entrar? até onde? | poucos |
| **Emulação** | se *este grupo* vier, nós percebemos? | os dois times, juntos |

A terceira não procura falha nova. Ela mede olhos e reflexos. Por isso combina com um time pequeno: aprende-se muito sem quebrar nada.

## Começar pelo sábado certo

Quem ataca escolas? Não é o grupo que mira usinas. Leo leu três relatórios públicos sobre ransomware em educação e marcou os comportamentos que se repetiam, cada um com o seu código do [ATT&CK](/conceitos/mitre-attack):

| Passo | Comportamento | Código |
| --- | --- | --- |
| 1 | entra com senha roubada pelo acesso remoto | T1078 |
| 2 | cria uma conta para voltar depois | T1136 |
| 3 | deixa uma tarefa agendada | T1053 |
| 4 | olha quem é quem no domínio | T1087 |
| 5 | junta arquivos em um pacote | T1560 |
| 6 | manda o pacote para fora | T1567 |
| 7 | apaga cópias e cifra | T1490, T1486 |

A MITRE publica planos prontos na *Adversary Emulation Library*. Há os completos, que imitam um grupo do começo ao fim, e os micro, que testam um comportamento comum a vários. Para começar, os micro bastam.

## Trocar cada passo por uma versão inofensiva

Aqui mora a diferença entre um exercício e um acidente. A pergunta é: *qual é a menor ação que deixa o mesmo rastro?*

| Comportamento | Versão do exercício | Por que é segura |
| --- | --- | --- |
| conta nova | criar `exercicio-01`, sem senha e bloqueada | não dá para entrar com ela |
| tarefa agendada | tarefa que escreve a hora em um arquivo | não faz mais nada |
| juntar arquivos | compactar uma pasta de textos inventados | nenhum dado real |
| mandar para fora | enviar 50 MB de zeros a um servidor **nosso** | nada sai da escola |
| cifrar tudo | **não se faz**. Vira conversa em cima da mesa | não há versão segura em produção |

Repare na última linha. Nem tudo se emula. O fim do ransomware é treinado com [cópias e restauração](/conceitos/missao-ransomware-simulado-e-recuperacao).

## A ficha de cada passo

Antes de qualquer ação, cada passo ganha uma ficha. O campo que muda tudo é o **rastro esperado**: quem escreve antes o que deveria aparecer não se convence depois de que “apareceu alguma coisa”.

```yaml passo-02.yaml
passo: 2
tecnica: T1136.001
comportamento: criar conta local para voltar depois
acao: criar a conta exercicio-01, bloqueada, em srv-teste
quem_faz: Leo
rastro_esperado:
  - fonte: auditd
    evento: ADD_USER
  - fonte: siem
    alerta: "Conta local criada fora do horário de manutenção"
prazo_do_alerta_min: 5
limpeza: remover a conta exercicio-01
parar_se: aparecer qualquer conta que não seja a do exercício
```

## Conferir o plano antes de marcar a data

Um programa curto lê as fichas e acusa o que falta. É melhor ouvir a crítica dele do que descobrir no dia:

```py confere.py
import glob
import yaml

for arquivo in sorted(glob.glob("passo-*.yaml")):
    f = yaml.safe_load(open(arquivo))
    falta = []
    if not f.get("rastro_esperado"):
        falta.append("não diz o que deveria aparecer")
    if not f.get("limpeza"):
        falta.append("não diz como desfazer")
    if not f.get("parar_se"):
        falta.append("não diz quando parar")
    print(f"{f['passo']}  {f['tecnica']:<10} {f['comportamento'][:44]:<45} {'; '.join(falta) or 'pronto'}")
```

O resultado:

```text saída
1  T1078      entrar pelo acesso remoto com conta de teste  pronto
2  T1136.001  criar conta local para voltar depois          pronto
3  T1053.003  tarefa agendada                               não diz como desfazer
4  T1087      listar contas do domínio                      não diz o que deveria aparecer
5  T1560      compactar textos inventados                   pronto
6  T1567      enviar zeros para servidor da escola          pronto
```

Os passos 3 e 4 voltam para a prancheta. O 4 é o mais interessante: ninguém soube dizer que rastro a listagem deixaria. Já é um achado, antes de o exercício começar.

## Ferramentas, quando o papel estiver bom

- **Atomic Red Team**: testes pequenos, um por técnica, com limpeza. Está [neste artigo](/conceitos/testar-deteccoes-com-atomic-red-team).
- **MITRE Caldera**: plataforma livre que encadeia passos. Potente, então só em laboratório até você conhecê-la bem.
- **Adversary Emulation Library**: planos prontos, para ler e adaptar.

Leia cada ação antes de rodar. Uma ferramenta de emulação faz coisas de verdade.

- [ ] O grupo escolhido ataca gente como nós, e há fonte para dizer isso.
- [ ] Cada passo tem código, ação inofensiva, rastro, prazo e limpeza.
- [ ] Nada de dado real, produção sem aviso ou técnica destrutiva.
- [ ] Há autorização por escrito, com datas e máquinas.

Quem quiser praticar o lado ofensivo tem laboratórios legais para isso, como as trilhas do TryHackMe e do Hack The Box.

> [!nao] Copiar não é atribuir
>
> Repetir o comportamento de um grupo ajuda a treinar. Se um dia o alerta tocar de verdade com os mesmos códigos, isso não prova que é ele. Técnicas são compartilhadas.

> [!atencao] Três passos já valem
>
> Não comece com o roteiro inteiro. Escolha os três que mais aparecem nos relatórios e faça em uma tarde.

## Fontes

- [MITRE ATT&CK: planos de emulação](https://attack.mitre.org/resources/adversary-emulation-plans/)
- [CTID: micro planos de emulação](https://ctid.mitre.org/projects/micro-emulation-plans/)
