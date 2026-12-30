> [!definicao]
>
> Um ***rootkit*** se instala com poder alto e **altera as respostas do sistema** para esconder a si e a outros. Um ***bootkit*** faz isso ainda mais cedo: carrega **antes** do sistema operacional.

> [!analogia] O porteiro que diz que não entrou ninguém
>
> Você liga e pergunta. “Tudo calmo, ninguém passou.” Ele foi comprado. Perguntar de novo, com mais jeito, dá a mesma resposta. A conta de água, porém, mostra dez pessoas morando no sexto andar.

```animacao
porteiro-comprado
```

## Os andares

| Onde | Poder | Sobrevive a |
| --- | --- | --- |
| programa comum adulterado | o da conta | reiniciar |
| **núcleo** (*kernel*) | tudo o que o sistema vê | reiniciar |
| **inicialização** | antes do sistema | às vezes, reinstalar |
| **firmware** da placa | antes de tudo | trocar o disco |

Quanto mais embaixo, mais raro, mais caro e mais difícil de tirar. Para uma escola, os dois últimos são improváveis. Vale entender porque explicam uma proteção que já está no seu computador e às vezes alguém desliga.

## Se o sistema mente, a quem perguntar?

A resposta clássica é fazer **a mesma pergunta por dois caminhos** e comparar. Isso se chama visão cruzada. Exemplos de pares:

| Pergunta | Caminho 1 | Caminho 2 |
| --- | --- | --- |
| que programas rodam? | lista do sistema | análise da memória copiada |
| que portas estão abertas? | `ss` na própria máquina | varredura **de fora** |
| que arquivos existem? | `ls` | o disco lido por outro computador |
| com quem ela fala? | `ss` na máquina | registro do firewall |

Um exemplo com dados prontos, da máquina `cantina-01`:

```text de_dentro.txt
22 sshd
443 nginx
```

```text de_fora.txt
22
443
8899
```

```text fluxo_do_firewall.txt
cantina-01 -> atualizacoes.example 443
cantina-01 -> 198.51.100.23 443
```

```text conexoes_da_maquina.txt
cantina-01 -> atualizacoes.example 443
```

```bash
echo "portas que ela não conta:"; comm -13 <(cut -d' ' -f1 de_dentro.txt | sort) <(sort de_fora.txt)
echo "conversas que ela não conta:"; comm -13 <(sort conexoes_da_maquina.txt) <(sort fluxo_do_firewall.txt)
```

```text saída
portas que ela não conta:
8899
conversas que ela não conta:
cantina-01 -> 198.51.100.23 443
```

A diferença não diz **o que** é. Diz que não dá para confiar nessa máquina. Antes de concluir, repita: uma conexão curta pode ter acabado entre uma foto e outra.

## Impedir: a corrente da inicialização

O **Secure Boot** faz a placa conferir a assinatura do carregador. O carregador confere o núcleo. O núcleo confere os módulos. Cada elo só passa adiante se o seguinte for legítimo. O **TPM** guarda medidas de cada etapa, e o disco cifrado só abre se elas baterem.

```bash
mokutil --sb-state                                   # Secure Boot ligado?
cat /sys/kernel/security/lockdown                    # o núcleo aceita ser alterado?
cat /proc/sys/kernel/tainted                         # 0 = nenhum módulo de fora
```

Em 2023, o **BlackLotus** mostrou um *bootkit* passando pelo Secure Boot com um carregador antigo, assinado e vulnerável. A saída foi **revogar** o carregador. Atualizações de firmware e da lista de revogados fazem parte da correção, e não só as do sistema.

## Reduzir a chance

- [ ] Secure Boot ligado, com senha no firmware.
- [ ] Atualização de firmware (no Linux, `fwupd`).
- [ ] No Windows, integridade de memória (HVCI) e a lista de drivers bloqueados.
- [ ] No Linux, só módulos assinados.
- [ ] Poucas contas de administrador. Sem poder alto, não há rootkit de núcleo.

O último vale por todos. Instalar esse tipo de coisa exige **já ter** controle. Impedir o passo anterior é o que protege no dia a dia.

## Reconhecer

- proteção desligada que ninguém desligou;
- driver ou módulo novo, sem assinatura ou de editor estranho;
- Secure Boot aparecendo desativado no inventário;
- ferramenta de segurança que trava ou não abre;
- a máquina diz uma coisa e a rede diz outra.

## Achou? Não limpe

Uma ferramenta de limpeza roda **sobre** o sistema que mente. O caminho confiável:

1. isolar, e copiar memória e disco, se o caso pedir [perícia](/conceitos/ordem-de-volatilidade);
2. atualizar ou regravar o firmware, a partir de fonte do fabricante;
3. apagar o disco e reinstalar por mídia confiável;
4. trazer de volta só os **dados**, sem os programas;
5. trocar as senhas usadas ali, de outra máquina.

> [!nao] Dados inventados
>
> As listas foram escritas para mostrar a comparação. Os comandos de Secure Boot não foram executados aqui, porque um contêiner não tem firmware próprio.

> [!atencao] Olhe o inventário
>
> Pergunte quantas máquinas estão com Secure Boot desligado. Quase sempre foi alguém que instalou outro sistema uma vez e esqueceu.

## Fontes

- [NSA: guia de mitigação do BlackLotus](https://media.defense.gov/2023/Jun/22/2003245723/-1/-1/0/CSI_BlackLotus_Mitigation_Guide.PDF)
- [ATT&CK T1014: rootkit](https://attack.mitre.org/techniques/T1014/)
- [ATT&CK T1542: antes do sistema](https://attack.mitre.org/techniques/T1542/)
