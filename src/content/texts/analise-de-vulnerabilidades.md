> [!definicao]
>
> A **análise de vulnerabilidades** separa, no que foi encontrado, o que é **falha real neste ambiente** do que é engano ou não se aplica, e avalia quanto cada uma importa.

> [!analogia] O barulho do carro
>
> “Está fazendo um toc-toc.” O aprendiz já quer trocar a suspensão. A mecânica experiente dá uma volta no quarteirão, abre o porta-malas e tira de lá uma garrafa solta. O barulho era real. O defeito, não.

```animacao
toc-toc-no-carro
```

## Quatro perguntas para cada suspeita

1. **Existe mesmo aqui?** Produto e versão confirmados por dentro.
2. **Está corrigida de outro jeito?** A distribuição pode ter remendado.
3. **O caminho está aberto?** A função vulnerável está ligada e alcançável?
4. **E se acontecesse?** O que se perde, em uma frase sem jargão.

## O engano mais comum de todos

O relatório diz: “OpenSSH 9.6 vulnerável, atualize para a 9.8”. No Ubuntu, a versão **continua** 9.6 e recebe a correção no pacote. O número depois do traço é que conta:

```bash
instalado=$(dpkg-query -W -f='${Version}' openssh-server)
corrigido="1:9.6p1-3ubuntu13.3"          # do aviso da distribuição para a CVE-2024-6387
dpkg --compare-versions "$instalado" ge "$corrigido" && echo "já corrigido"
```

```text saída
instalado:           1:9.6p1-3ubuntu13.20
corrigido a partir:  1:9.6p1-3ubuntu13.3
resultado:           já corrigido; o relatório olhou só o 9.6
```

A resposta vem do **aviso da distribuição**, e não do site do programa. Debian, Ubuntu e Red Hat publicam uma página por CVE com a versão corrigida de cada edição. E lembre: programa atualizado precisa ser **reiniciado**. O arquivo novo no disco não troca o que está na memória.

## O que nenhuma lista traz

As falhas mais caras de um sistema próprio são de **regra**:

| Suspeita | Como confirmar sem dano |
| --- | --- |
| aluno vê o que é de outro | duas contas de teste, dados inventados |
| desconto aplicado duas vezes | pedido de teste, em homologação |
| etapa pulada no cadastro | repetir o fluxo fora de ordem |
| conta desligada ainda entra | conta de teste, desligada na hora |

Ninguém acha isso lendo versões. Acha-se entendendo o que o sistema **deveria** fazer, e conferindo.

## Anotar a decisão

Para cada suspeita, uma linha com um de três destinos:

```text decisoes.csv
item,destino,prova,quem
OpenSSH 9.6,descartada,pacote já corrigido (dpkg),Leo
aluno abre boletim de outro,confirmada,conta A leu registro da conta B em homologação,Eva
TLS 1.0 na impressora,aceita,sem atualização; rede isolada; rever em 06/2027,Marta
```

- **Descartada** precisa de prova, igual à confirmada. Senão a mesma suspeita volta todo mês.
- **Aceita** tem dono, motivo e data. É decisão do **negócio**, e não de quem testa.

## O que a defesa percebe

A confirmação cuidadosa é discreta: alguns pedidos fora do comum, um erro 500 isolado, uma conta de teste abrindo endereço alheio. Quem só alerta por volume não vê. Um bom sinal para vigiar é a **recusa de permissão** (403) em série para a mesma conta, tentando números vizinhos.

## Antes de escrever no relatório

- [ ] Confirmei em pelo menos dois jeitos?
- [ ] Consigo repetir do zero?
- [ ] Testei no ambiente certo?
- [ ] Sei dizer o que a pessoa **perde**, sem usar sigla?
- [ ] Olhei se a mesma falha existe em outros lugares do sistema?

A quinta pergunta multiplica o valor do trabalho. Uma falha de permissão em uma tela quase nunca está sozinha.

> [!nao] Versão do laboratório
>
> O pacote é o do Ubuntu 24.04 do contêiner. Outros sistemas têm outra versão corrigida: consulte a página da sua distribuição.

> [!atencao] Um descarte por dia
>
> Pegue o relatório parado na gaveta e descarte ou confirme **uma** linha por dia, com prova. Em dois meses ele virou uma lista em que se confia.

## Fontes

- [Ubuntu: CVE-2024-6387](https://ubuntu.com/security/CVE-2024-6387)
- [Debian: por que as versões parecem antigas](https://www.debian.org/security/faq)
