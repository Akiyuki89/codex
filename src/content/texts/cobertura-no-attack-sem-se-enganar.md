> [!definicao]
>
> **Cobertura** é a parte das técnicas do ATT&CK que você consegue **perceber**. É um mapa útil para decidir o próximo passo, e uma armadilha quando vira um percentual para mostrar.

> [!analogia] O álbum que parece cheio
>
> Teo diz que o **álbum** está completo. Abra: nesta página, a figurinha está **colada**. Naquela, há um **desenho** a lápis no lugar. Na outra, só o **nome** escrito. De longe, nenhum espaço está vazio. A irmã propõe uma regra: **caneta verde** só no que está colado. Sobram onze páginas. Menos bonito, e agora dá para saber **que figurinhas trocar**.

```animacao
album-que-parece-cheio-cy
```

## Por que o verde engana

Você tem uma regra com a etiqueta T1136, *Create Account*. O quadrado fica verde. Mas:

| Pergunta | Resposta da nossa regra |
| --- | --- |
| Que variante? | Só conta **local**. Faltam domínio e nuvem |
| Em que sistema? | Só Linux |
| Em quantas máquinas? | 6 de 14 servidores mandam o log |
| Já disparou em teste? | Uma vez |
| Alguém atende? | Sim, com playbook |

É uma boa regra. “Cobrimos a T1136” seria mentira.

## Pintar por nível

| Nível | Quer dizer |
| --- | --- |
| **0** | Nada |
| **1** | O registro existe e dá para procurar depois |
| **2** | Há regra, nunca testada |
| **3** | Testada: disparou |
| **4** | Testada em variantes diferentes, com playbook e tempo medido |

Muita equipe descobre que seus verdes eram **2**. E que o nível **1** já é uma conquista: permite [caçar](/conceitos/threat-hunting) e investigar.

## Não tente as 227

A versão 20.2 tem 227 técnicas e 479 subtécnicas. Ninguém precisa de todas. Um filtro honesto:

**Das 227 às suas quinze**

```fluxo
Tire as de sistemas que você não tem
O que atacou organizações parecidas?
O que apareceu na sua modelagem de ameaças?
O que já aconteceu aqui?
Dê preferência às que antecedem o estrago
Quinze. Leve todas ao nível 3
```

Para uma escola: conta válida, phishing, conta criada, execução por interpretador, serviço remoto, apagar backups, cifrar dados, enviar dados para fora. São oito, e já dizem muito.

## O mapa que ajuda

```text cobertura.csv
tecnica,nome,nivel,onde,falta
T1078,conta valida,3,portal e VPN,sistema antigo sem log
T1136,criar conta,3,6 de 14 servidores,Windows e nuvem
T1059,interpretador,2,maquinas da secretaria,testar
T1490,impedir recuperacao,0,-,PRIORIDADE
T1486,cifrar para impacto,1,servidor de arquivos,regra de volume
```

A última coluna é a que gera trabalho. Um mapa sem ela é um quadro na parede.

O [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) pinta os níveis em cima da matriz.

## Falar com a direção

| Evite | Prefira |
| --- | --- |
| “Cobertura de 62%” | “Das 15 que mais nos ameaçam, percebemos 9, com teste” |
| “Faltam 86 técnicas” | “Não veríamos alguém apagando os backups. Resolve em duas semanas” |

- [ ] Cada quadrado pintado aponta para a regra e para o último teste
- [ ] Escrevi em quais máquinas vale
- [ ] Rebaixo o nível quando o teste fica com mais de seis meses
- [ ] Reviso as quinze a cada semestre

> [!nao] Comparar o seu percentual com o de outra empresa
>
> Cada uma conta de um jeito, em ambientes diferentes. O fabricante também mede em **condições de laboratório**. Compare você com você, há seis meses.

> [!atencao] Detectar não é a única defesa
>
> Para algumas técnicas, **impedir** custa menos. Se macro da internet está bloqueada, a detecção dela perde urgência. Marque também o que está **barrado**.
