> [!definicao]
>
> **Purple Team** é o trabalho em que Red e Blue atuam **juntos e às claras**: um executa uma ação combinada e inofensiva, o outro procura o sinal, e os dois ajustam a detecção antes de seguir. Mais do que um time, é um jeito de trabalhar.

> [!analogia] Quem cozinha e quem prova, no mesmo fogão
>
> “Pus mais sal. E agora?” “Ainda falta.” “E agora?” “Agora sim.” Em dez minutos o prato está no ponto. Se o cozinheiro mandasse o prato pronto por entrega e recebesse a crítica por carta, levaria um ano para acertar o mesmo feijão.

```animacao
cozinha-a-quatro-maos
```

## A diferença está no relógio

| | Red Team | Purple Team |
| --- | --- | --- |
| Defesa sabe? | não | sim |
| Descobre a falha de detecção | no relatório, semanas depois | na hora |
| Conserta | no trimestre seguinte | na mesma tarde |
| Mede | o tempo real de reação | a cobertura |
| Quando | casa já madura | quase sempre |

O Red Team continua necessário para uma coisa que o Purple não mede: se as **pessoas** percebem sem aviso.

## A volta completa

**Um passo do exercício**

```fluxo
Escolher uma técnica que importa para a casa
Combinar a versão inofensiva dela
Executar e anotar a hora exata
Procurar o sinal: registro, regra, alerta
Não veio? Descobrir onde se perdeu
Ajustar e repetir o mesmo passo
Guardar a regra e o teste
```

O quinto passo tem quatro respostas possíveis: **não foi registrado**, foi registrado e **não chegou**, chegou e **ninguém fez a regra**, ou a regra tocou e **ninguém viu**. Cada uma tem um dono diferente.

## Antes e depois

O resultado de uma tarde, em uma tabela que qualquer pessoa lê:

```text tarde.csv
passo,manha,tarde,onde se perdia
entrada com conta de teste em 5 maquinas,nada,alerta,sem regra
tarefa agendada nova,registro,alerta,sem regra
interpretador aberto pelo editor de texto,nada,alerta,registro desligado
conta nova em grupo poderoso,alerta,alerta,-
copia grande para fora,nada,registro,firewall nao enviava
```

```bash
awk -F, 'NR>1 {m[$2]++; t[$3]++; n++} END {
  split("nada registro alerta", o, " ")
  printf "%-10s %6s %6s\n", "", "manhã", "tarde"
  for (i=1;i<=3;i++) printf "%-9s %5d %5d\n", o[i], m[o[i]], t[o[i]] }' tarde.csv
```

```text saída
           manhã  tarde
nada          3     0
registro      1     1
alerta        1     4
```

De um alerta em cinco para quatro em cinco, sem comprar nada. O dado é inventado, e a proporção é comum em primeiras vezes: quase tudo se perde em **registro desligado** ou **regra que ninguém escreveu**.

## Quem senta à mesa

- alguém que executa. Na escola, pode ser a Eva com [testes atômicos](/conceitos/testar-deteccoes-com-atomic-red-team);
- alguém que olha os registros;
- alguém que **pode mudar** a configuração na hora. Sem essa pessoa, vira reunião;
- alguém que anota.

Duas pessoas bastam para começar. Já fizeram bons exercícios só com uma, trocando de cadeira.

## O que estraga

- [ ] Placar “vermelho 4, azul 1”. Quem perde para de vir.
- [ ] Vinte técnicas em uma tarde. Faça cinco, até o fim.
- [ ] Ação que ninguém sabe desfazer.
- [ ] Ajuste feito na mão e não guardado. Na próxima atualização, some.
- [ ] Nunca repetir. Regra que não é testada quebra em silêncio.

Para a última, transforme cada passo em verificação mensal automática. O planejamento detalhado está em [planejar um exercício](/conceitos/planejar-um-exercicio-de-purple-team), e a pontuação em [medir o que foi detectado](/conceitos/medir-o-que-foi-detectado).

> [!nao] Só com ação combinada
>
> Todos os passos são versões inofensivas, em máquinas e contas de teste, com autorização. Nada aqui imita dano.

> [!atencao] Um passo, amanhã
>
> Crie uma conta de teste em um grupo de administração e veja se alguém percebe em uma hora. Depois remova. Esse é um exercício de Purple Team completo.

## Fontes

- [MITRE: ATT&CK, primeiros passos](https://attack.mitre.org/resources/)
- [Atomic Red Team](https://www.atomicredteam.io/)
