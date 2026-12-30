> [!definicao]
>
> A **limpeza** devolve o ambiente ao estado combinado: remove contas, arquivos, regras e acessos criados durante o teste, e destrói com segurança o que foi coletado.

> [!analogia] A equipe do palco depois do show
>
> O público foi embora, e o trabalho não acabou. Cada fita no chão tem o seu lugar numa lista. Confere-se cabo por cabo. Um prego esquecido não aparece na foto. Aparece na manhã seguinte, no pé de quem veio dançar.

```animacao
palco-depois-do-show
```

## O que costuma ficar

- **conta** `teste2`, com senha fácil e papel de coordenação;
- **regra de firewall** aberta “só durante o teste”;
- arquivo de ferramenta em uma pasta temporária;
- **chave** adicionada para facilitar o acesso;
- dados inventados misturados aos relatórios;
- exceção no antivírus ou no WAF.

Há incidentes reais que começaram por uma dessas. Para quem encontra, tanto faz quem a criou.

## Antes e depois

A forma confiável é uma **foto** do que importa, tirada antes, e outra no fim:

```text antes.txt
conta:ana
conta:beto
conta:lia
fw:443 aberto para todos
fw:22 só da rede da TI
chave:eva@ti
```

```text depois.txt
conta:ana
conta:beto
conta:lia
conta:teste-aluno-1
fw:443 aberto para todos
fw:22 aberto para 10.66.9.5
fw:22 só da rede da TI
chave:eva@ti
chave:nova@escola
```

```text diario.txt
conta:teste-aluno-1
conta:teste-aluno-2
fw:22 aberto para 10.66.9.5
```

```bash
for item in antes depois diario; do sort "$item.txt" > "$item.ord"; done
comm -13 antes.ord depois.ord > sobrou.ord
echo "REMOVER (foi o teste):";      comm -12 sobrou.ord diario.ord | sed 's/^/  /'
echo "INVESTIGAR (ninguém anotou):"; comm -23 sobrou.ord diario.ord | sed 's/^/  /'
echo "SUMIU (estava antes):";        comm -23 antes.ord depois.ord | sed 's/^/  /'
```

```text saída
REMOVER (foi o teste):
  conta:teste-aluno-1
  fw:22 aberto para 10.66.9.5
INVESTIGAR (ninguém anotou):
  chave:nova@escola
SUMIU (estava antes):
```

Duas coisas a retirar, e uma terceira que muda a conversa: uma **chave nova** que não está no diário. Pode ser esquecimento de quem testou, trabalho normal da equipe ou outra pessoa. Só se descobre perguntando, e o prazo é hoje.

`comm` compara listas ordenadas. Com `-13`, mostra só o que apareceu no segundo.

## O que não se apaga

**Os registros.** Limpar não é sumir com o rastro. Os logs do período ficam, porque provam o que foi feito e ajudam a treinar a detecção. Quem testa e apaga logs quebrou o contrato.

Marque o período na ferramenta de registros, com uma nota: “teste autorizado, de 12 a 16/01, origem 10.66.9.5”. Daqui a um ano, alguém vai agradecer.

## O que foi coletado

Capturas, telas, listas de contas e o próprio relatório são um mapa do tesouro.

| Item | Destino |
| --- | --- |
| evidências do relatório | cifradas, com o cliente |
| anotações de trabalho | cifradas, 30 dias após o reteste, depois destruídas |
| senhas descobertas | avisadas por telefone, **trocadas**, nunca escritas no relatório |
| dado pessoal encontrado por acidente | apagado já, com registro do aviso |

Para destruir com certeza, guarde desde o começo em um volume cifrado e destrua a **chave**. Em SSD e na nuvem, “apagar o arquivo” não garante nada.

## Encerrar

- [ ] A diferença entre as fotos é zero, ou cada item tem explicação.
- [ ] Contas de teste removidas, e não só bloqueadas.
- [ ] Regras e exceções temporárias desfeitas.
- [ ] Senhas conhecidas durante o teste, trocadas.
- [ ] Defesas desligadas para o teste, religadas **e testadas**.
- [ ] Termo assinado: o que foi removido, por quem, quando.
- [ ] Data de destruição dos dados na agenda.

Quem confere deve ser **o cliente**, com a lista na mão. Quem criou tende a achar que já tirou.

> [!nao] Listas curtas de exemplo
>
> Em um servidor de verdade, a foto inclui contas, grupos, chaves, tarefas, serviços, portas e regras. As ferramentas do módulo ajudam a montá-la.

> [!atencao] Ponha validade na criação
>
> Conta de teste já nasce com data para expirar. Se tudo o mais falhar, ela some sozinha.

## Fontes

- [NIST SP 800-115: depois do teste](https://csrc.nist.gov/pubs/sp/800/115/final)
- [NIST SP 800-88: destruir dados](https://csrc.nist.gov/pubs/sp/800/88/r2/final)
